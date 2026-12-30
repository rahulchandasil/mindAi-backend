const express = require("express");
const messageRouter = express.Router();

const {
  createMessage,
  getMessages,
  getConversationMessagesForReview,
} = require("../controllers/message.Controller.js");
const { protect } = require("../middleWares/authMiddleware.js");
const { authorize } = require("../middleWares/roleMiddleware.js");
const validate = require("../middleWares/validateMiddleware");
const { conversationIdParamSchema } = require("../validators/common.validator");
const {
  createMessageBodySchema,
  messagePaginationQuerySchema,
} = require("../validators/api.validator");

messageRouter.post(
  "/:conversationId",
  protect,
  validate({ params: conversationIdParamSchema, body: createMessageBodySchema }),
  createMessage
);

messageRouter.get(
  "/:conversationId",
  protect,
  validate({
    params: conversationIdParamSchema,
    query: messagePaginationQuerySchema,
  }),
  getMessages
);

messageRouter.get(
  "/review/:conversationId",
  protect,
  authorize("admin", "therapist"),
  validate({ params: conversationIdParamSchema }),
  getConversationMessagesForReview
);

module.exports = messageRouter;
