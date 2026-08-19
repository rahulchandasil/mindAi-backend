const asyncHandler = require("express-async-handler");
const TherapistNote = require("../models/therapistNote.model");
const Conversation = require("../models/conversation.model");

// Create Note
const createNote = asyncHandler(async (req, res) => {
  const { note } = req.body;

  const conversation = await Conversation.findById(
    req.params.conversationId
  );

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  const therapistNote = await TherapistNote.create({
    therapist: req.user._id,
    conversation: conversation._id,
    note,
  });

  res.status(201).json(therapistNote);
});

// Get Notes
const getNotes = asyncHandler(async (req, res) => {
  const notes = await TherapistNote.find({
    conversation: req.params.conversationId,
  })
    .populate("therapist", "name email")
    .sort({ createdAt: -1 });

  res.json(notes);
});

// Update Note
const updateNote = asyncHandler(async (req, res) => {
  const note = await TherapistNote.findById(req.params.id);

  if (!note) {
    res.status(404);
    throw new Error("Note not found");
  }

  note.note = req.body.note;

  await note.save();

  res.json(note);
});

// Delete Note
const deleteNote = asyncHandler(async (req, res) => {
  const note = await TherapistNote.findById(req.params.id);

  if (!note) {
    res.status(404);
    throw new Error("Note not found");
  }

  await note.deleteOne();

  res.json({
    message: "Note deleted successfully",
  });
});

module.exports = {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
};