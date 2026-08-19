const asyncHandler = require("express-async-handler");
const Message = require("../models/message.model");
const Conversation = require("../models/conversation.model");
const { generateAIResponse } = require("../services/openai.service");
const {
  analyzeMessage
} = require("../services/analysis.Service.js");
const {
  analyzeMentalHealth,
} = require(
  "../services/mentalHealthAnalysis.Service.js"
);
const {
  isHighRisk,
  getCrisisResponse,
} = require("../services/safety.Service.js");
const Alert = require("../models/alert.model.js");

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

 await Message.create({
  conversation: conversation._id,
  sender: "user",
  content,
});

// Update title from first message
if (
  conversation.title === "New Conversation" &&
  content.trim()
) {
  conversation.title =
    content.length > 40
      ? content.substring(0, 40) + "..."
      : content;
}

let analysis;

try {
  analysis = await analyzeMentalHealth(content);

  console.log("AI analysis used");

} catch (error) {

  console.error("AI analysis failed with error:", error.message || error);
  console.log(
    "AI analysis failed, using fallback"
  );

  analysis = analyzeMessage(content);
}

  conversation.moodScore =
  analysis.moodScore;

conversation.riskLevel =
  analysis.riskLevel;

if (analysis.summary) {
  conversation.summary =
    analysis.summary;
}
if (analysis.riskLevel === "high") {

  conversation.crisisFlag = true;

  const existingAlert = await Alert.findOne({
    conversation: conversation._id,
    status: "pending",
  });

  if (!existingAlert) {
    await Alert.create({
      user: req.user._id,
      conversation: conversation._id,
      reason: analysis.summary || "High Risk Mental Health Analysis",
    });
  }
}

await conversation.save();

const previousMessages = await Message.find({
  conversation: conversation._id,
}).sort({
  createdAt: 1,
});

const history = [
  {
    role: "system",
    content:
      "You are a supportive mental health assistant. Do not diagnose diseases. Encourage users to seek professional help when appropriate.",
  },
];

previousMessages.forEach((msg) => {
  history.push({
    role:
      msg.sender === "ai"
        ? "assistant"
        : "user",

    content: msg.content,
  });
});

let aiReply;

if (isHighRisk(analysis)) {

  aiReply = getCrisisResponse();

} else {

  try {
    aiReply = await generateAIResponse(history);
  } catch (error) {
    console.error("Failed to generate AI response:", error.message || error);
    aiReply = "I'm having trouble connecting to the AI provider right now. Please make sure the OpenRouter API key is set correctly in the server's .env file.";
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
  });
});

module.exports = {
  chatWithAI,
};