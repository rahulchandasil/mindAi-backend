const asyncHandler = require("express-async-handler");
const TherapistNote = require("../models/therapistNote.model");
const Conversation = require("../models/conversation.model");
const Alert = require("../models/alert.model");

const ensureTherapistAssigned = async (conversationId, user) => {
  if (user.role === "admin") return true;

  const assignedAlert = await Alert.findOne({
    conversation: conversationId,
    assignedTherapist: user._id,
  });

  return Boolean(assignedAlert);
};

// Create Note
const createNote = asyncHandler(async (req, res) => {
  const { note } = req.body;
  const { conversationId } = req.params;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  const isAuthorized = await ensureTherapistAssigned(conversationId, req.user);
  if (!isAuthorized) {
    res.status(403);
    throw new Error("Not authorized to add notes to this conversation");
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
  const { conversationId } = req.params;

  const isAuthorized = await ensureTherapistAssigned(conversationId, req.user);
  if (!isAuthorized) {
    res.status(403);
    throw new Error("Not authorized to view notes for this conversation");
  }

  const notes = await TherapistNote.find({ conversation: conversationId })
    .populate("therapist", "name email avatar")
    .sort({ createdAt: -1 });

  res.json(notes);
});

// Update Note (ownership check enforced)
const updateNote = asyncHandler(async (req, res) => {
  const note = await TherapistNote.findById(req.params.id);

  if (!note) {
    res.status(404);
    throw new Error("Note not found");
  }

  if (note.therapist.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to edit this note");
  }

  note.note = req.body.note;
  await note.save();

  res.json(note);
});

// Delete Note (ownership check enforced)
const deleteNote = asyncHandler(async (req, res) => {
  const note = await TherapistNote.findById(req.params.id);

  if (!note) {
    res.status(404);
    throw new Error("Note not found");
  }

  if (note.therapist.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to delete this note");
  }

  await note.deleteOne();

  res.json({
    success: true,
    message: "Note deleted successfully",
  });
});

module.exports = {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
};
