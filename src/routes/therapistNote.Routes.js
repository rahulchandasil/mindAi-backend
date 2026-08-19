const express = require("express");
const therapistNoteRouter = express.Router();

const {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
} = require("../controllers/therapistNote.Controller");

const { protect } = require("../middleWares/authMiddleware");
const { authorize } = require("../middleWares/roleMiddleware");

// Create Note
therapistNoteRouter.post(
  "/:conversationId",
  protect,
  authorize("therapist"),
  createNote
);

// Get Notes
therapistNoteRouter.get(
  "/:conversationId",
  protect,
  authorize("therapist"),
  getNotes
);

// Update Note
therapistNoteRouter.put(
  "/:id",
  protect,
  authorize("therapist"),
  updateNote
);

// Delete Note
therapistNoteRouter.delete(
  "/:id",
  protect,
  authorize("therapist"),
  deleteNote
);

module.exports = therapistNoteRouter;