const asyncHandler = require("express-async-handler");

const Conversation = require("../models/conversation.model");
const Alert = require("../models/alert.model");

const getAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [aggResult, totalAlerts] = await Promise.all([
    Conversation.aggregate([
      { $match: { user: userId } },
      { $sort: { createdAt: 1 } },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalConversations: { $sum: 1 },
                averageMood: { $avg: "$moodScore" },
                highRisk: {
                  $sum: { $cond: [{ $eq: ["$maxRiskLevel", "high"] }, 1, 0] },
                },
                mediumRisk: {
                  $sum: { $cond: [{ $eq: ["$riskLevel", "medium"] }, 1, 0] },
                },
                lowRisk: {
                  $sum: { $cond: [{ $eq: ["$riskLevel", "low"] }, 1, 0] },
                },
              },
            },
          ],
          moodHistory: [
            { $sort: { createdAt: -1 } },
            { $limit: 50 },
            { $sort: { createdAt: 1 } },
            {
              $project: {
                _id: 0,
                date: "$createdAt",
                moodScore: 1,
                riskLevel: 1,
              },
            },
          ],
        },
      },
    ]),
    Alert.countDocuments({ user: userId }),
  ]);

  const facet = aggResult[0] || { summary: [], moodHistory: [] };
  const summary = facet.summary[0] || {
    totalConversations: 0,
    averageMood: 0,
    highRisk: 0,
    mediumRisk: 0,
    lowRisk: 0,
  };

  res.json({
    totalConversations: summary.totalConversations,
    averageMood:
      summary.totalConversations > 0
        ? Number(summary.averageMood.toFixed(1))
        : 0,
    highRisk: summary.highRisk,
    mediumRisk: summary.mediumRisk,
    lowRisk: summary.lowRisk,
    totalAlerts,
    moodHistory: facet.moodHistory,
  });
});

module.exports = {
  getAnalytics,
};
