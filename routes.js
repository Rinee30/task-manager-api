const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const auth = require("../middleware/authMiddleware");

// Create Task
router.post("/", auth, async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || title.length < 3) return res.status(400).json({ msg: "Title must be at least 3 characters" });
    const task = new Task({ title, user: req.user.id });
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Get all tasks
router.get("/", auth, async (req, res) => {
  const tasks = await Task.find({ user: req.user.id });
  res.json(tasks);
});

// Get task by ID
router.get("/:id", auth, async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
  if (!task) return res.status(404).json({ msg: "Task not found" });
  res.json(task);
});

// Update task
router.put("/:id", auth, async (req, res) => {
  const { title, completed } = req.body;
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: { title, completed } },
    { new: true }
  );
  if (!task) return res.status(404).json({ msg: "Task not found" });
  res.json(task);
});

// Delete task
router.delete("/:id", auth, async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!task) return res.status(404).json({ msg: "Task not found" });
  res.json({ msg: "Task deleted" });
});

module.exports = router;