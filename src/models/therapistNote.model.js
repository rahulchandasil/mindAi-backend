const mongoose = require("mongoose");

const therapistNoteSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    note: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

therapistNoteSchema.index({ conversation: 1, createdAt: -1 });
therapistNoteSchema.index({ therapist: 1, createdAt: -1 });

module.exports = mongoose.model(
  "TherapistNote",
  therapistNoteSchema
);