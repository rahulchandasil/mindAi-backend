const express = require("express");
const notificationRouter = express.Router();

const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notification.Controller");

const { protect } = require("../middleWares/authMiddleware");

// Get all notifications
notificationRouter.get("/", protect, getNotifications);

// Get unread notification count
notificationRouter.get("/unread-count", protect, getUnreadCount);

// Mark all notifications as read
notificationRouter.patch("/read-all", protect, markAllAsRead);

// Mark one notification as read
notificationRouter.patch("/:id/read", protect, markAsRead);

// Delete notification
notificationRouter.delete("/:id", protect, deleteNotification);

module.exports = notificationRouter;