const express = require("express");
const conversationRouter = express.Router();
const {
    createConversation,
    getConverstions,
    getConversationById,
    deleteConversation,
} = require("../controllers/conversation.Controller.js");
const {protect} = require("../middleWares/authMiddleware.js");

conversationRouter.post("/",protect,createConversation);
conversationRouter.get("/",protect,getConverstions);
conversationRouter.get("/:id",protect,getConversationById);
conversationRouter.delete("/:id",protect,deleteConversation);

module.exports = conversationRouter;
