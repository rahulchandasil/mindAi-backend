const asyncHandler = require("express-async-handler");

const Conversation = require("../models/conversation.model");
const Alert = require("../models/alert.model");

const getAnalytics = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    user: req.user._id,
  }).sort({ createdAt: 1 });

  const totalConversations = conversations.length;

  const averageMood =
    totalConversations > 0
      ? (
          conversations.reduce(
            (sum, c) => sum + c.moodScore,
            0
          ) / totalConversations
        ).toFixed(1)
      : 0;

  const highRisk = conversations.filter(
    (c) => c.riskLevel === "high"
  ).length;

  const mediumRisk = conversations.filter(
    (c) => c.riskLevel === "medium"
  ).length;

  const lowRisk = conversations.filter(
    (c) => c.riskLevel === "low"
  ).length;

  const totalAlerts = await Alert.countDocuments({
    user: req.user._id,
  });

  const moodHistory = conversations.map((c) => ({
    date: c.createdAt,
    moodScore: c.moodScore,
  }));

  res.json({
    totalConversations,
    averageMood,
    highRisk,
    mediumRisk,
    lowRisk,
    totalAlerts,
    moodHistory,
  });
});

module.exports = {
  getAnalytics,
};