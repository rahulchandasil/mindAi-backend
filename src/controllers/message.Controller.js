const asyncHandler = require("express-async-handler");
const Message = require("../models/message.model.js");
const Conversation = require("../models/conversation.model.js");

const createMessage = asyncHandler(async(req,res)=>{
    const { content,sender } = req.body;
    const conversation = await Conversation.findOne({
        _id: req.params.conversationId,
        user: req.user._id,
    })
    if(!conversation){
        res.status(404);
        throw new Error("conversation not found");
    }

    const message = await Message.create({
        conversation: conversation._id,
        sender,
        content,
    });
    res.status(201).json(message);
});
const getMessagge = asyncHandler(async(req,res)=>{
    const conversation = await Conversation.findOne({
        _id: req.params.conversationId,
        user: req.user._id,
    });
    if(!conversation){
        res.status(404);
        throw new Error("conversation not found");
    };
    const message = await Message.find({
        conversation: conversation._id,
    }).sort({
        createdAt: 1,
    });
    res.json(message);
})
const getConversationMessagesForReview =
  asyncHandler(async (req, res) => {

    const messages = await Message.find({
      conversation: req.params.conversationId,
    }).sort({
      createdAt: 1,
    });

    res.json(messages);
});
module.exports = {
    createMessage,
    getMessagge,
    getConversationMessagesForReview,
}