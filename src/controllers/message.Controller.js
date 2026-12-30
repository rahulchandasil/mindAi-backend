const asyncHandler = require("express-async-handler");
const Message = require("../models/message.model.js");
const Conversation = require("../models/conversation.model.js");
const Alert = require("../models/alert.model.js");

const createMessage = asyncHandler(async (req, res) => {
  const { content } = req.body;

  const conversation = await Conversation.findOne({
    _id: req.params.conversationId,
    user: req.user._id,
  });

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  // Always force sender to "user" so clients cannot spoof AI messages
  const message = await Message.create({
    conversation: conversation._id,
    sender: "user",
    content,
  });

  res.status(201).json(message);
});

const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({
    _id: req.params.conversationId,
    user: req.user._id,
  });

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  const limit = Number(req.query.limit) || 50;
  const query = { conversation: conversation._id };

  if (req.query.before) {
    query.createdAt = { $lt: new Date(req.query.before) };
  }

  const messagesDesc = await Message.find(query)
    .sort({ createdAt: -1 })
    .limit(limit + 1);

  const hasMore = messagesDesc.length > limit;
  const pageMessages = hasMore ? messagesDesc.slice(0, limit) : messagesDesc;
  const messages = pageMessages.reverse();

  res.json({
    success: true,
    data: messages,
    meta: {
      limit,
      hasMore,
      nextCursor: hasMore && messages.length > 0 ? messages[0].createdAt : null,
    },
  });
});

const getConversationMessagesForReview = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;

  // BOLA check: therapists can only review conversations assigned to them via an alert
  if (req.user.role === "therapist") {
    const assignedAlert = await Alert.findOne({
      conversation: conversationId,
      assignedTherapist: req.user._id,
    });

    if (!assignedAlert) {
      res.status(403);
      throw new Error("Not authorized to view messages for this conversation");
    }
  }

  const messages = await Message.find({
    conversation: conversationId,
  }).sort({ createdAt: 1 });

  res.json(messages);
});

module.exports = {
  createMessage,
  getMessages,
  getMessagge: getMessages,
  getConversationMessagesForReview,
};
