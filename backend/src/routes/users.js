const express = require("express");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/trusted", auth(["child"]), async (req, res) => {
  try {
    const trustedRoles = ["educator", "social_worker", "guardian"];
    const rows = await User.find({
      _id: { $ne: req.user.id },
      role: { $in: trustedRoles }
    }).select("_id name role");

    res.json({ users: rows.map(r => ({ id: r._id, name: r.name, role: r.role })) });
  } catch (err) {
    res.status(500).json({ message: "Could not load trusted users" });
  }
});

module.exports = router;

