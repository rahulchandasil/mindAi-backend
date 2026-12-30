const express = require("express");
const chatRouter = express.Router();

const {
  chatWithAI,
  streamChatWithAI,
} = require("../controllers/chat.Controller");
const { protect } = require("../middleWares/authMiddleware");
const validate = require("../middleWares/validateMiddleware");
const { chatLimiter } = require("../middleWares/rateLimitMiddleware");
const { conversationIdParamSchema } = require("../validators/common.validator");
const { chatMessageBodySchema } = require("../validators/api.validator");

chatRouter.post(
  "/:conversationId/stream",
  protect,
  chatLimiter,
  validate({ params: conversationIdParamSchema, body: chatMessageBodySchema }),
  streamChatWithAI
);

chatRouter.post(
  "/:conversationId",
  protect,
  chatLimiter,
  validate({ params: conversationIdParamSchema, body: chatMessageBodySchema }),
  chatWithAI
);

module.exports = chatRouter;
