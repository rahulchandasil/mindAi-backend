const asyncHandler = require("express-async-handler");
const Conversation = require("../models/conversation.model.js");
const Message = require("../models/message.model.js");
const Alert = require("../models/alert.model.js");
const TherapistNote = require("../models/therapistNote.model.js");

const createConversation = asyncHandler(async (req, res) => {
  const conversation = await Conversation.create({
    user: req.user._id,
  });
  res.status(201).json(conversation);
});

const getConversations = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [conversations, total] = await Promise.all([
    Conversation.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    Conversation.countDocuments({ user: req.user._id }),
  ]);

  res.json({
    success: true,
    data: conversations,
    meta: {
      page,
      limit,
      total,
      hasMore: skip + conversations.length < total,
    },
  });
});

const getConversationById = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  res.json(conversation);
});

const deleteConversation = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  // Cascade delete related records so no orphaned documents remain
  await Promise.all([
    Message.deleteMany({ conversation: conversation._id }),
    Alert.deleteMany({ conversation: conversation._id }),
    TherapistNote.deleteMany({ conversation: conversation._id }),
    conversation.deleteOne(),
  ]);

  res.json({
    success: true,
    message: "Conversation deleted",
  });
});

module.exports = {
  createConversation,
  getConversations,
  getConverstions: getConversations,
  getConversationById,
  deleteConversation,
};
