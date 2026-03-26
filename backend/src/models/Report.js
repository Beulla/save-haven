const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    child: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isAnonymous: { type: Boolean, default: false },
    category: { type: String },
    description: { type: String, required: true },
    status: { type: String, enum: ["pending", "reviewing", "resolved", "escalated", "new", "in_review", "closed"], default: "pending" },
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    severity: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    notes: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);

