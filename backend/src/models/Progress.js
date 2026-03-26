const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
  {
    child: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    module: { type: mongoose.Schema.Types.ObjectId, ref: "LearningModule", required: true },
    completion: { type: Number, min: 0, max: 100, default: 0 },
    score: { type: Number, min: 0, max: 100 },
    notes: { type: String },
    submissionText: { type: String },
    educatorFeedback: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Progress", progressSchema);

