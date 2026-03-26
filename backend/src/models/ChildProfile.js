const mongoose = require("mongoose");

const childProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    age: { type: Number },
    grade: { type: String },
    language: { type: String, default: "en" },
    needs: { type: [String], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ChildProfile", childProfileSchema);

