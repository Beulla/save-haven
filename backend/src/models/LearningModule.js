const mongoose = require("mongoose");

const learningModuleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    subject: { type: String },
    gradeLevel: { type: String },
    contentUrl: { type: String },
    content: { type: String },
    type: { type: String, enum: ["lesson", "assignment"], default: "lesson" },
    estimatedMinutes: { type: Number },
    tags: { type: [String], default: [] },
    dueDate: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LearningModule", learningModuleSchema);

