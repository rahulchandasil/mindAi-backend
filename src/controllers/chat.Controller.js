const asyncHandler = require("express-async-handler");
const config = require("../config/config");
const Message = require("../models/message.model");
const Conversation = require("../models/conversation.model");
const Alert = require("../models/alert.model.js");
const Notification = require("../models/notification.model.js");
const User = require("../models/user.model.js");
const {
  generateAIResponse,
  streamAIResponse,
} = require("../services/openAi.Service");
const { analyzeMessage } = require("../services/analysis.Service.js");
const {
  analyzeMentalHealth,
} = require("../services/mentalHealthAnalysis.Service.js");
const {
  isHighRisk,
  getCrisisResponse,
} = require("../services/safety.Service.js");

const RISK_RANK = { low: 1, medium: 2, high: 3 };

const SYSTEM_PROMPT =
  "You are a compassionate, supportive mental health assistant. Never diagnose medical or psychiatric conditions. Offer practical, evidence-informed coping strategies (such as grounding or breathing exercises) when helpful, and encourage users to seek professional help when appropriate.";

const runAnalysis = async (content) => {
  // Fast deterministic crisis check first so urgent self-harm is never missed
  const quickCheck = analyzeMessage(content);
  if (quickCheck.riskLevel === "high") {
    return quickCheck;
  }

  try {
    return await analyzeMentalHealth(content);
  } catch (error) {
    console.error("AI analysis failed, using fallback:", error.message || error);
    return quickCheck;
  }
};

const handleHighRiskAlert = async ({ user, conversation, analysis }) => {
  conversation.crisisFlag = true;
  conversation.maxRiskLevel = "high";

  const existingAlert = await Alert.findOne({
    conversation: conversation._id,
    status: "pending",
  });

  if (existingAlert) {
    return existingAlert;
  }

  const alert = await Alert.create({
    user: user._id,
    conversation: conversation._id,
    reason: analysis.summary || "High risk mental health indicator detected",
  });

  // Notify all admins of the new high-risk alert
  const admins = await User.find({ role: "admin" }).select("_id");
  if (admins.length > 0) {
    await Notification.insertMany(
      admins.map((admin) => ({
        receiver: admin._id,
        sender: user._id,
        type: "alert",
        title: "High-Risk Alert Triggered",
        message: `A high-risk conversation needs review (${user.name}).`,
        isRead: false,
      }))
    );
  }

  return alert;
};

const buildChatHistory = async (conversation) => {
  const recentMessages = await Message.find({
    conversation: conversation._id,
  })
    .sort({ createdAt: -1 })
    .limit(config.CHAT_HISTORY_LIMIT);

  const ordered = recentMessages.reverse();
  const history = [{ role: "system", content: SYSTEM_PROMPT }];

  if (conversation.summary) {
    history.push({
      role: "system",
      content: `Brief context from earlier in this conversation: ${conversation.summary}`,
    });
  }

  for (const msg of ordered) {
    history.push({
      role: msg.sender === "ai" ? "assistant" : "user",
      content: msg.content,
    });
  }

  return history;
};

const persistUserTurn = async ({ req, conversation, content }) => {
  if (conversation.title === "New Conversation" && content.trim()) {
    conversation.title =
      content.length > 40 ? `${content.substring(0, 40)}...` : content;
  }

  const analysis = await runAnalysis(content);

  const userMessage = await Message.create({
    conversation: conversation._id,
    sender: "user",
    content,
    moodScore: analysis.moodScore,
    riskLevel: analysis.riskLevel,
  });

  conversation.moodScore = analysis.moodScore;
  conversation.riskLevel = analysis.riskLevel;

  const currentMax = conversation.maxRiskLevel || "low";
  if ((RISK_RANK[analysis.riskLevel] || 1) >= (RISK_RANK[currentMax] || 1)) {
    conversation.maxRiskLevel = analysis.riskLevel;
  }

  if (analysis.summary) {
    conversation.summary = analysis.summary;
  }

  if (isHighRisk(analysis)) {
    await handleHighRiskAlert({ user: req.user, conversation, analysis });
  }

  await conversation.save();

  return { analysis, userMessage };
};

const chatWithAI = asyncHandler(async (req, res) => {
  const { content } = req.body;

  const conversation = await Conversation.findOne({
    _id: req.params.conversationId,
    user: req.user._id,
  });

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  const { analysis } = await persistUserTurn({ req, conversation, content });

  let aiReply;

  if (isHighRisk(analysis)) {
    aiReply = getCrisisResponse();
  } else {
    const history = await buildChatHistory(conversation);
    try {
      aiReply = await generateAIResponse(history);
    } catch (error) {
      console.error("Failed to generate AI response:", error.message || error);
      aiReply =
        "I'm temporarily unable to connect to the assistant right now. Please try again in a moment.";
    }
  }

  const aiMessage = await Message.create({
    conversation: conversation._id,
    sender: "ai",
    content: aiReply,
  });

  res.json({
    reply: aiReply,
    message: aiMessage,
    analysis: {
      moodScore: analysis.moodScore,
      riskLevel: analysis.riskLevel,
      crisisFlag: conversation.crisisFlag,
    },
  });
});

// Server-Sent Events (SSE) streaming endpoint for instant chat UX
const streamChatWithAI = asyncHandler(async (req, res) => {
  const { content } = req.body;

  const conversation = await Conversation.findOne({
    _id: req.params.conversationId,
    user: req.user._id,
  });

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  const { analysis } = await persistUserTurn({ req, conversation, content });

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  const sendEvent = (event, payload) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  sendEvent("meta", {
    conversationId: conversation._id,
    moodScore: analysis.moodScore,
    riskLevel: analysis.riskLevel,
    crisisFlag: conversation.crisisFlag,
  });

  let aiReply = "";

  if (isHighRisk(analysis)) {
    aiReply = getCrisisResponse();
    sendEvent("crisis", { message: aiReply });
  } else {
    const history = await buildChatHistory(conversation);
    try {
      aiReply = await streamAIResponse(history, (token) => {
        sendEvent("token", { token });
      });
    } catch (error) {
      console.error("Streaming AI error:", error.message || error);
      aiReply =
        "I'm temporarily unable to connect to the assistant right now. Please try again in a moment.";
      sendEvent("error", { message: aiReply });
    }
  }

  const aiMessage = await Message.create({
    conversation: conversation._id,
    sender: "ai",
    content: aiReply,
  });

  sendEvent("done", {
    reply: aiReply,
    message: aiMessage,
  });
  res.end();
});

module.exports = {
  chatWithAI,
  streamChatWithAI,
};
