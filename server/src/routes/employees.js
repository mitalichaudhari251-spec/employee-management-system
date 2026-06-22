const express = require("express");

const Employee = require("../models/Employee");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  const employees = await Employee.find({}).sort({ createdAt: -1 }).lean();
  res.json({ employees });
});

router.post("/", async (req, res) => {
  const { name, dept, role, email, status } = req.body || {};
  if (!name || !dept || !role || !email) {
    return res.status(400).json({ error: "name, dept, role, email are required" });
  }

  const employee = await Employee.create({
    name: String(name).trim(),
    dept: String(dept).trim(),
    role: String(role).trim(),
    email: String(email).trim().toLowerCase(),
    status: status ? String(status) : "Active",
  });

  res.status(201).json({ employee });
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const update = {};
  for (const key of ["name", "dept", "role", "email", "status"]) {
    if (req.body && req.body[key] != null) update[key] = req.body[key];
  }
  if (update.email) update.email = String(update.email).trim().toLowerCase();

  const employee = await Employee.findByIdAndUpdate(id, update, { new: true });
  if (!employee) return res.status(404).json({ error: "employee not found" });
  res.json({ employee });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const employee = await Employee.findByIdAndDelete(id);
  if (!employee) return res.status(404).json({ error: "employee not found" });
  res.json({ ok: true });
});

module.exports = router;

