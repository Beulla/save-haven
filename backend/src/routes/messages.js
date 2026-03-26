const express = require("express");
const Message = require("../models/Message");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth(["child", "educator", "social_worker", "guardian", "admin"]), async (req, res) => {
  try {
    const { recipientId, content, to } = req.body;
    if (!recipientId && !to) {
      return res.status(400).json({ message: "Recipient ID is required" });
    }
    if (!content && !req.body.body) {
      return res.status(400).json({ message: "Message content is required" });
    }
    const mongoose = require("mongoose");
    const recipient = recipientId || to;
    if (!mongoose.Types.ObjectId.isValid(recipient)) {
      return res.status(400).json({ message: "Invalid recipient ID format" });
    }
    const messageData = {
      from: req.user.id,
      to: recipient,
      body: content || req.body.body,
    };
    const message = await Message.create(messageData);
    const populated = await Message.findById(message._id).populate("from", "name email").populate("to", "name email");
    res.status(201).json(populated);
  } catch (err) {
    console.error("Message creation error:", err);
    res.status(500).json({ message: "Could not send message", error: err.message });
  }
});

router.get("/", auth(["child", "educator", "social_worker", "guardian", "admin"]), async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ from: req.user.id }, { to: req.user.id }]
    })
      .populate("from", "name email")
      .populate("to", "name email")
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Could not load messages" });
  }
});

module.exports = router;

