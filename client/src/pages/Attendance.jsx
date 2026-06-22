import React, { useEffect, useMemo, useState } from "react";
import "./attendance.css";
import { apiFetch } from "../api/client";

const Attendance = () => {

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = useMemo(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch(`/api/attendance?date=${encodeURIComponent(today)}`);
        if (mounted) setEmployees(data.attendance || []);
      } catch (err) {
        if (mounted) setError(err.message || "Failed to load attendance");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [today]);

  const markAttendance = async (employeeId, newStatus) => {
    setError("");
    try {
      await apiFetch("/api/attendance/mark", {
        method: "POST",
        body: JSON.stringify({ employeeId, date: today, status: newStatus }),
      });
      setEmployees((prev) =>
        prev.map((e) =>
          e.employeeId === employeeId ? { ...e, status: newStatus } : e
        )
      );
    } catch (err) {
      setError(err.message || "Failed to mark attendance");
    }
  };

  const presentCount = employees.filter(emp => emp.status === "Present").length;

  return (
    <div className="attendance-container">
      <h1>Attendance Management</h1>

      <div className="attendance-summary">
        Total Employees: {employees.length} | 
        Present Today: {presentCount}
      </div>

      {error ? (
        <p style={{ color: "#dc2626", marginTop: 8, marginBottom: 0 }}>
          {error}
        </p>
      ) : null}

      <table className="attendance-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
            <th>Mark</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan="3">Loading...</td>
            </tr>
          ) : employees.length === 0 ? (
            <tr>
              <td colSpan="3">No employees yet. Add employees first.</td>
            </tr>
          ) : employees.map((emp) => (
            <tr key={emp.employeeId}>
              <td>{emp.name}</td>
              <td className={emp.status === "Present" ? "present" : "absent"}>
                {emp.status}
              </td>
              <td>
                <button 
                  className="present-btn"
                  onClick={() => markAttendance(emp.employeeId, "Present")}
                >
                  Present
                </button>
                <button 
                  className="absent-btn"
                  onClick={() => markAttendance(emp.employeeId, "Absent")}
                >
                  Absent
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Attendance;
