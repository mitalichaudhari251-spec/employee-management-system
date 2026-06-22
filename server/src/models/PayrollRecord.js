const mongoose = require("mongoose");

const PayrollRecordSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    employeeName: { type: String, required: true, trim: true },
    salary: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["Paid", "Pending"],
      default: "Pending",
    },
    month: {
      type: String,
      required: true, // format: YYYY-MM
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PayrollRecord", PayrollRecordSchema);

