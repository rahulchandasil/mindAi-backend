const asyncHandler = require("express-async-handler");
const Notification = require("../models/notification.model");

// Get all notifications for logged-in user (paginated)
const getNotifications = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [notifications, total] = await Promise.all([
    Notification.find({ receiver: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("sender", "name email avatar"),
    Notification.countDocuments({ receiver: req.user._id }),
  ]);

  res.json({
    success: true,
    data: notifications,
    meta: {
      page,
      limit,
      total,
      hasMore: skip + notifications.length < total,
    },
  });
});

// Get unread notification count (FIXED: query `receiver`, not `user`)
const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({
    receiver: req.user._id,
    isRead: false,
  });

  res.json({ count });
});

// Mark one notification as read
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    res.status(404);
    throw new Error("Notification not found");
  }

  if (notification.receiver.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized");
  }

  notification.isRead = true;
  await notification.save();

  res.json(notification);
});

// Mark all notifications as read
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    {
      receiver: req.user._id,
      isRead: false,
    },
    {
      isRead: true,
    }
  );

  res.json({
    success: true,
    message: "All notifications marked as read",
  });
});

// Delete notification
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    res.status(404);
    throw new Error("Notification not found");
  }

  if (notification.receiver.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized");
  }

  await notification.deleteOne();

  res.json({
    success: true,
    message: "Notification deleted",
  });
});

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
