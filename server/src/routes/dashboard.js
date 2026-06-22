const express = require("express");

const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const Task = require("../models/Task");
const PayrollRecord = require("../models/PayrollRecord");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

function formatDate(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function shortDayLabel(d) {
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

router.get("/summary", async (req, res) => {
  const totalEmployees = await Employee.countDocuments({});

  const today = formatDate(new Date());
  const presentToday = await Attendance.countDocuments({
    date: today,
    status: "Present",
  });

  const pendingTasks = await Task.countDocuments({
    status: { $in: ["Pending", "In Progress"] },
  });

  res.json({
    totalEmployees,
    presentToday,
    pendingTasks,
  });
});

router.get("/weekly-attendance", async (req, res) => {
  const days = [];
  const today = new Date();

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d);
  }

  const results = [];

  // eslint-disable-next-line no-restricted-syntax
  for (const d of days) {
    const dateStr = formatDate(d);
    // eslint-disable-next-line no-await-in-loop
    const present = await Attendance.countDocuments({
      date: dateStr,
      status: "Present",
    });
    results.push({
      name: shortDayLabel(d),
      attendance: present,
      date: dateStr,
    });
  }

  res.json({ points: results });
});

router.get("/recent-activity", async (req, res) => {
  const [attendance, payroll] = await Promise.all([
    Attendance.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("employee", "name")
      .lean(),
    PayrollRecord.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const items = [];

  attendance.forEach((a) => {
    items.push({
      type: "attendance",
      employee: a.employee && a.employee.name ? a.employee.name : "Unknown",
      action: "Marked Attendance",
      date: a.date,
      status: a.status === "Present" ? "Completed" : "Pending",
      createdAt: a.createdAt,
    });
  });

  payroll.forEach((p) => {
    items.push({
      type: "payroll",
      employee: p.employeeName,
      action: "Payroll Record",
      date: p.month,
      status: p.status === "Paid" ? "Completed" : "Pending",
      createdAt: p.createdAt,
    });
  });

  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  res.json({ items: items.slice(0, 5) });
});

module.exports = router;

