const express = require("express");
const LearningModule = require("../models/LearningModule");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth(["educator", "admin"]), async (req, res) => {
  try {
    const moduleDoc = await LearningModule.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(moduleDoc);
  } catch (err) {
    res.status(500).json({ message: "Could not create module" });
  }
});

router.get("/", auth(["child", "educator", "social_worker", "guardian", "admin"]), async (req, res) => {
  try {
    const filters = {};
    if (req.query.gradeLevel) {
      filters.gradeLevel = req.query.gradeLevel;
    }
    if (req.query.type) {
      filters.type = req.query.type;
    }
    if (req.query.upcoming === "true") {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      filters.dueDate = { $gte: startOfToday };
    }
    const modules = await LearningModule.find(filters).sort({ createdAt: -1 });
    res.json(modules);
  } catch (err) {
    res.status(500).json({ message: "Could not load modules" });
  }
});

module.exports = router;

