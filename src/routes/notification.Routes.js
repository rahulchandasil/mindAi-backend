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
const validate = require("../middleWares/validateMiddleware");
const {
  idParamSchema,
  paginationQuerySchema,
} = require("../validators/common.validator");

notificationRouter.get(
  "/",
  protect,
  validate({ query: paginationQuerySchema }),
  getNotifications
);

notificationRouter.get("/unread-count", protect, getUnreadCount);

notificationRouter.patch("/read-all", protect, markAllAsRead);

notificationRouter.patch(
  "/:id/read",
  protect,
  validate({ params: idParamSchema }),
  markAsRead
);

notificationRouter.delete(
  "/:id",
  protect,
  validate({ params: idParamSchema }),
  deleteNotification
);

module.exports = notificationRouter;
