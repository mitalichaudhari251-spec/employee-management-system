import React, { useEffect, useState } from "react";
import "./payrollSummary.css";
import { apiFetch } from "../../api/client";

const PayrollSummary = () => {
  const [summary, setSummary] = useState({
    totalPayroll: 0,
    employeesPaid: 0,
    pendingPayments: 0,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      setError("");
      try {
        const data = await apiFetch("/api/payroll/summary");
        if (mounted) {
          setSummary({
            totalPayroll: data.totalPayroll || 0,
            employeesPaid: data.employeesPaid || 0,
            pendingPayments: data.pendingPayments || 0,
          });
        }
      } catch (err) {
        if (mounted) setError(err.message || "Failed to load payroll summary");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const { totalPayroll, employeesPaid, pendingPayments } = summary;
  const paidAmount = totalPayroll; // simplified: total of current month
  const pendingAmount = pendingPayments; // count of pending items

  return (
    <div className="payroll-summary">
      <h2>Payroll Summary</h2>

      {error ? (
        <p style={{ color: "#dc2626", marginTop: 4, marginBottom: 8 }}>
          {error}
        </p>
      ) : null}

      <div className="payroll-cards">
        <div className="payroll-card total">
          <p>Total Payroll</p>
          <h3>₹ {totalPayroll.toLocaleString()}</h3>
        </div>

        <div className="payroll-card paid">
          <p>Paid Amount</p>
          <h3>₹ {paidAmount.toLocaleString()}</h3>
        </div>

        <div className="payroll-card pending">
          <p>Pending Amount</p>
          <h3>{pendingAmount.toLocaleString()}</h3>
        </div>
      </div>
    </div>
  );
};

export default PayrollSummary;
