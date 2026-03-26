const express = require("express");
const Report = require("../models/Report");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth(["child"]), async (req, res) => {
  try {
    const { isAnonymous, category, description, severity } = req.body;
    const data = {
      isAnonymous: !!isAnonymous,
      category,
      description,
      severity
    };
    if (!isAnonymous) {
      data.child = req.user.id;
    }
    const report = await Report.create(data);
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ message: "Could not submit report" });
  }
});

router.get("/", auth(["social_worker", "admin"]), async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 }).populate("child");
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: "Could not load reports" });
  }
});

router.patch("/:id", auth(["social_worker", "admin"]), async (req, res) => {
  try {
    const update = { status: req.body.status, handledBy: req.user.id };
    if (req.body.notes) {
      update.notes = req.body.notes;
    }
    const report = await Report.findByIdAndUpdate(req.params.id, update, { new: true }).populate("child");
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: "Could not update report" });
  }
});

module.exports = router;

