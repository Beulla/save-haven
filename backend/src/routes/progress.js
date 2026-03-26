const express = require("express");
const Progress = require("../models/Progress");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth(["child", "educator", "admin"]), async (req, res) => {
  try {
    const childId = req.body.child || req.user.id;
    const moduleId = req.body.moduleId || req.body.module;
    if (!moduleId) {
      return res.status(400).json({ message: "Module id is required" });
    }
    const update = {
      completion: req.body.completion,
      score: req.body.score
    };
    if (req.body.notes !== undefined) {
      update.notes = req.body.notes;
    }
    if (req.body.submissionText !== undefined) {
      update.submissionText = req.body.submissionText;
    }
    if (req.body.educatorFeedback !== undefined) {
      update.educatorFeedback = req.body.educatorFeedback;
    }

    const progress = await Progress.findOneAndUpdate(
      { child: childId, module: moduleId },
      { $set: update },
      { new: true, upsert: true }
    ).populate("module").populate("child");

    res.status(200).json(progress);
  } catch (err) {
    res.status(500).json({ message: "Could not save progress" });
  }
});

router.get("/me", auth(["child"]), async (req, res) => {
  try {
    const rows = await Progress.find({ child: req.user.id }).populate("module").populate("child");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Could not load progress" });
  }
});

router.get("/", auth(["educator", "social_worker", "guardian", "admin"]), async (req, res) => {
  try {
    const rows = await Progress.find().populate("module").populate("child");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Could not load progress" });
  }
});

module.exports = router;

