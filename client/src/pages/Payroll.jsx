import React, { useEffect, useMemo, useState } from "react";
import "./payroll.css";
import { apiFetch } from "../api/client";

const Payroll = () => {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({
    totalPayroll: 0,
    employeesPaid: 0,
    pendingPayments: 0,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    employeeId: "",
    salary: "",
  });
  const [employees, setEmployees] = useState([]);

  const currentMonthLabel = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [summaryData, recordsData, employeesData] = await Promise.all([
          apiFetch("/api/payroll/summary"),
          apiFetch("/api/payroll/records"),
          apiFetch("/api/employees"),
        ]);
        if (!mounted) return;
        setSummary({
          totalPayroll: summaryData.totalPayroll || 0,
          employeesPaid: summaryData.employeesPaid || 0,
          pendingPayments: summaryData.pendingPayments || 0,
        });
        setRecords(recordsData.records || []);
        setEmployees(employeesData.employees || []);
      } catch (err) {
        if (mounted) setError(err.message || "Failed to load payroll data");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    if (!form.employeeId || !form.salary) return;
    setError("");
    try {
      const data = await apiFetch("/api/payroll/records", {
        method: "POST",
        body: JSON.stringify({
          employeeId: form.employeeId,
          salary: Number(form.salary),
        }),
      });
      setRecords((prev) => [data.record, ...prev]);
      setForm({ employeeId: "", salary: "" });
      const summaryData = await apiFetch("/api/payroll/summary");
      setSummary({
        totalPayroll: summaryData.totalPayroll || 0,
        employeesPaid: summaryData.employeesPaid || 0,
        pendingPayments: summaryData.pendingPayments || 0,
      });
    } catch (err) {
      setError(err.message || "Failed to add payroll record");
    }
  };

  const handleMarkPaid = async (id) => {
    setError("");
    try {
      const data = await apiFetch(`/api/payroll/records/${id}/mark-paid`, {
        method: "POST",
      });
      setRecords((prev) =>
        prev.map((r) => (r._id === id ? data.record : r))
      );
      const summaryData = await apiFetch("/api/payroll/summary");
      setSummary({
        totalPayroll: summaryData.totalPayroll || 0,
        employeesPaid: summaryData.employeesPaid || 0,
        pendingPayments: summaryData.pendingPayments || 0,
      });
    } catch (err) {
      setError(err.message || "Failed to mark as paid");
    }
  };

  const filteredRecords = records;

  return (
    <div className="payroll-page">

      {/* Header Section */}
      <div className="payroll-header">
        <div>
          <h2>Payroll Management</h2>
          <p>Manage salary payments and track payroll status</p>
        </div>

        <div className="payroll-actions">
          <select className="month-select">
            <option>{currentMonthLabel}</option>
          </select>

          <button className="primary-btn">Run Payroll</button>
        </div>
      </div>

      {/* Stats Section */}
      <div className="payroll-stats">

        <div className="stat-card gradient-blue">
          <h4>Total Payroll</h4>
          <h2>₹ {summary.totalPayroll.toLocaleString()}</h2>
        </div>

        <div className="stat-card gradient-green">
          <h4>Employees Paid</h4>
          <h2>{summary.employeesPaid}</h2>
        </div>

        <div className="stat-card gradient-orange">
          <h4>Pending Payments</h4>
          <h2>{summary.pendingPayments}</h2>
        </div>

      </div>

      {/* Table Section */}
      <div className="payroll-table-container">

        <div className="table-header">
          <form
            onSubmit={handleAddRecord}
            style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
          >
            <select
              name="employeeId"
              value={form.employeeId}
              onChange={handleChange}
            >
              <option value="">Select Employee</option>
              {employees.map((e) => (
                <option key={e._id} value={e._id}>
                  {e.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              name="salary"
              placeholder="Salary"
              value={form.salary}
              onChange={handleChange}
              min="0"
            />
            <button type="submit" className="primary-btn">
              Add Record
            </button>
          </form>
          <button className="export-btn">Export CSV</button>
        </div>

        {error ? (
          <p style={{ color: "#dc2626", marginTop: 8, marginBottom: 0 }}>
            {error}
          </p>
        ) : null}

        <table className="payroll-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Salary</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">Loading...</td>
              </tr>
            ) : filteredRecords.length === 0 ? (
              <tr>
                <td colSpan="5">No payroll records yet.</td>
              </tr>
            ) : (
              filteredRecords.map((r, idx) => (
                <tr key={r._id}>
                  <td>{idx + 1}</td>
                  <td>{r.employeeName}</td>
                  <td>₹ {r.salary.toLocaleString()}</td>
                  <td>
                    <span
                      className={
                        r.status === "Paid" ? "badge paid" : "badge pending"
                      }
                    >
                      {r.status}
                    </span>
                  </td>
                  <td>
                    {r.status === "Pending" ? (
                      <button
                        className="action-btn green"
                        type="button"
                        onClick={() => handleMarkPaid(r._id)}
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <button className="action-btn" type="button">
                        View Slip
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

      </div>

    </div>
  );
};

export default Payroll;