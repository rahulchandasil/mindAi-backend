const asyncHandler = require("express-async-handler");

const User = require("../models/user.model");
const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const Alert = require("../models/alert.model");

const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalConversations,
    totalMessages,
    totalAlerts,
    pendingAlerts,
    resolvedAlerts,
  ] = await Promise.all([
    User.countDocuments(),
    Conversation.countDocuments(),
    Message.countDocuments(),
    Alert.countDocuments(),
    Alert.countDocuments({ status: "pending" }),
    Alert.countDocuments({ status: "resolved" }),
  ]);

  res.json({
    totalUsers,
    totalConversations,
    totalMessages,
    totalAlerts,
    pendingAlerts,
    resolvedAlerts,
  });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find()
      .select("-password -resetPasswordToken -resetPasswordExpire")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(),
  ]);

  res.json({
    success: true,
    data: users,
    meta: {
      page,
      limit,
      total,
      hasMore: skip + users.length < total,
    },
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    "-password -resetPasswordToken -resetPasswordExpire"
  );

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  user.role = req.body.role;
  await user.save();

  res.json({
    success: true,
    message: "User role updated successfully",
    data: user,
  });
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
};
