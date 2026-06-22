const express = require("express");

const Task = require("../models/Task");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  const tasks = await Task.find({}).sort({ createdAt: -1 }).lean();
  res.json({ tasks });
});

router.post("/", async (req, res) => {
  const { title, status } = req.body || {};
  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }

  const task = await Task.create({
    title: String(title).trim(),
    status: status || "Pending",
  });

  res.status(201).json({ task });
});

router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { status, title } = req.body || {};

  const update = {};
  if (title != null) update.title = String(title).trim();
  if (status != null) update.status = status;

  const task = await Task.findByIdAndUpdate(id, update, { new: true });
  if (!task) return res.status(404).json({ error: "task not found" });
  res.json({ task });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const task = await Task.findByIdAndDelete(id);
  if (!task) return res.status(404).json({ error: "task not found" });
  res.json({ ok: true });
});

module.exports = router;

