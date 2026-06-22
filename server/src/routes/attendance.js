const express = require("express");

const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  const date = String(req.query.date || "").trim();
  if (!date) return res.status(400).json({ error: "date query param (YYYY-MM-DD) is required" });

  const employees = await Employee.find({}).sort({ createdAt: -1 }).lean();
  const records = await Attendance.find({ date }).lean();
  const map = new Map(records.map((r) => [String(r.employee), r.status]));

  const attendance = employees.map((e) => ({
    employeeId: String(e._id),
    name: e.name,
    status: map.get(String(e._id)) || "Absent",
  }));

  res.json({ date, attendance });
});

router.post("/mark", async (req, res) => {
  const { employeeId, date, status } = req.body || {};
  if (!employeeId || !date || !status) {
    return res.status(400).json({ error: "employeeId, date, status are required" });
  }
  if (!["Present", "Absent"].includes(status)) {
    return res.status(400).json({ error: "status must be Present or Absent" });
  }

  const employee = await Employee.findById(employeeId).lean();
  if (!employee) return res.status(404).json({ error: "employee not found" });

  const record = await Attendance.findOneAndUpdate(
    { employee: employeeId, date: String(date) },
    { status: String(status) },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();

  res.json({ record });
});

module.exports = router;

