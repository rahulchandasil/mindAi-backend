const express = require("express");
const conversationRouter = express.Router();

const {
  createConversation,
  getConversations,
  getConversationById,
  deleteConversation,
} = require("../controllers/conversation.Controller.js");
const { protect } = require("../middleWares/authMiddleware.js");
const validate = require("../middleWares/validateMiddleware");
const {
  idParamSchema,
  paginationQuerySchema,
} = require("../validators/common.validator");

conversationRouter.post("/", protect, createConversation);

conversationRouter.get(
  "/",
  protect,
  validate({ query: paginationQuerySchema }),
  getConversations
);

conversationRouter.get(
  "/:id",
  protect,
  validate({ params: idParamSchema }),
  getConversationById
);

conversationRouter.delete(
  "/:id",
  protect,
  validate({ params: idParamSchema }),
  deleteConversation
);

module.exports = conversationRouter;
