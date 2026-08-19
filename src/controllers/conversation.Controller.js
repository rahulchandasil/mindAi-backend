const asyncHandler = require("express-async-handler");
const Conversation = require("../models/conversation.model.js");

const createConversation = asyncHandler(async(req,res)=>{
    const conversation = await Conversation.create({
        user: req.user._id,
    });
    res.status(201).json(conversation)
});
const getConverstions = asyncHandler(async(req,res)=>{
    const conversations = await Conversation.find({
        user: req.user._id,
    }).sort({
        updatedAt: -1,
    });
    res.json(conversations);
});
const getConversationById = asyncHandler(async(req,res)=>{
    const conversation = await Conversation.findOne({
        _id: req.params.id,
        user: req.user._id,
    });
    if(!conversation){
        res.status(404);
        throw new Error ("conversation not found");
    }
    res.json(conversation)
});
const deleteConversation = asyncHandler(async(req,res)=>{
    const conversation = await Conversation.findOne({
        _id: req.params.id,
        user: req.user._id,
    });
    if(!conversation){
        res.status(404);
        throw new Error("conversation not found");
    }
    await conversation.deleteOne();
    res.json({
        success: true,
        message: "conversation deleted,"
})
});
module.exports = {
    createConversation,
    getConverstions,
    getConversationById,
    deleteConversation,

}