const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const authRoutes = require("./src/routes/auth");
const learningRoutes = require("./src/routes/learning");
const reportRoutes = require("./src/routes/reports");
const messageRoutes = require("./src/routes/messages");
const progressRoutes = require("./src/routes/progress");
const userRoutes = require("./src/routes/users");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Database not reachable" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/users", userRoutes);

const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/havenlearn";

mongoose
  .connect(mongoUri, { dbName: "havenlearn" })
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch(err => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });

