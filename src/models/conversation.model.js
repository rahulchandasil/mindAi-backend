const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      default: "New Conversation",
    },
    riskLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },

    maxRiskLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },

    moodScore: {
      type: Number,
      default: 5,
    },

    summary: {
      type: String,
      default: "",
    },
    crisisFlag: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

conversationSchema.index({ user: 1, updatedAt: -1 });
conversationSchema.index({ user: 1, riskLevel: 1 });
conversationSchema.index({ user: 1, createdAt: 1 });

module.exports = mongoose.model("Conversation", conversationSchema);
