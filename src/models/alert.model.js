const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    reason: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "reviewed", "resolved"],
      default: "pending",
    },
    assignedTherapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

alertSchema.index({ status: 1, createdAt: -1 });
alertSchema.index({ assignedTherapist: 1, status: 1, createdAt: -1 });
alertSchema.index({ conversation: 1, status: 1 });
alertSchema.index({ user: 1 });

module.exports = mongoose.model("Alert", alertSchema);
