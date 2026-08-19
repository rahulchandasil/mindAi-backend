const asyncHandler = require("express-async-handler");

const User = require("../models/user.model");
const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const Alert = require("../models/alert.model");

const getDashboardStats = asyncHandler(
  async (req, res) => {

    const totalUsers =
      await User.countDocuments();

    const totalConversations =
      await Conversation.countDocuments();

    const totalMessages =
      await Message.countDocuments();

    const totalAlerts =
      await Alert.countDocuments();

    const pendingAlerts =
      await Alert.countDocuments({
        status: "pending",
      });

    const resolvedAlerts =
      await Alert.countDocuments({
        status: "resolved",
      });

    res.json({
      totalUsers,
      totalConversations,
      totalMessages,
      totalAlerts,
      pendingAlerts,
      resolvedAlerts,
    });
  }
);


const getAllUsers = asyncHandler(
  async (req, res) => {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(users);
  }
);

const updateUserRole = asyncHandler(
  async (req, res) => {

    const user = await User.findById(
      req.params.id
    );

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    user.role = req.body.role;

    await user.save();

    res.json(user);
  }
);

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
};