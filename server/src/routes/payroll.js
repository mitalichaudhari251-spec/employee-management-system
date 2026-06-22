const express = require("express");

const PayrollRecord = require("../models/PayrollRecord");
const Employee = require("../models/Employee");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

function getCurrentMonth() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${yyyy}-${mm}`;
}

router.get("/summary", async (req, res) => {
  const month = req.query.month || getCurrentMonth();

  const records = await PayrollRecord.find({ month }).lean();

  const totalPayroll = records.reduce((sum, r) => sum + (r.salary || 0), 0);
  const employeesPaid = records.filter((r) => r.status === "Paid").length;
  const pendingPayments = records.filter((r) => r.status === "Pending").length;

  res.json({
    month,
    totalPayroll,
    employeesPaid,
    pendingPayments,
  });
});

router.get("/records", async (req, res) => {
  const month = req.query.month || getCurrentMonth();
  const records = await PayrollRecord.find({ month })
    .sort({ createdAt: -1 })
    .lean();
  res.json({ month, records });
});

router.post("/records", async (req, res) => {
  const { employeeId, salary, status, month } = req.body || {};
  if (!employeeId || salary == null) {
    return res
      .status(400)
      .json({ error: "employeeId and salary are required" });
  }

  const employee = await Employee.findById(employeeId).lean();
  if (!employee) return res.status(404).json({ error: "employee not found" });

  const record = await PayrollRecord.create({
    employee: employeeId,
    employeeName: employee.name,
    salary: Number(salary),
    status: status || "Pending",
    month: month || getCurrentMonth(),
  });

  res.status(201).json({ record });
});

router.post("/records/:id/mark-paid", async (req, res) => {
  const { id } = req.params;
  const record = await PayrollRecord.findByIdAndUpdate(
    id,
    { status: "Paid" },
    { new: true }
  );
  if (!record) return res.status(404).json({ error: "record not found" });
  res.json({ record });
});

module.exports = router;

