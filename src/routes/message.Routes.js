const express = require("express");
const messageRouter = express.Router();
const {
    createMessage,
    getMessagge,
    getConversationMessagesForReview,
} = require("../controllers/message.Controller.js");
const {protect} = require("../middleWares/authMiddleware.js")
const  {authorize} = require("../middleWares/roleMiddleware.js")

messageRouter.post("/:conversationId",protect,createMessage);
messageRouter.get("/:conversationId",protect,getMessagge);
messageRouter.get(
  "/review/:conversationId",
  protect,
  authorize("admin", "therapist"),
  getConversationMessagesForReview
);

module.exports = messageRouter;
