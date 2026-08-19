const express = require("express");

const chatRouter = express.Router();

const { chatWithAI } = require("../controllers/chat.controller");

const { protect } = require("../middleWares/authMiddleware");

chatRouter.post(
  "/:conversationId",
  protect,
  chatWithAI
);

module.exports = chatRouter;