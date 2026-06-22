
import { useEffect, useState } from "react";
import "./integration.css";
import { apiFetch } from "../api/client";

function AIIntegration() {
  const [status, setStatus] = useState({
    attendance_running: false,
    backendHealthy: false,
    aiHealthy: false,
  });
  const [form, setForm] = useState({ employee_id: "", name: "" });
  const [log, setLog] = useState([]);
  const [loadingAction, setLoadingAction] = useState(false);
  const [error, setError] = useState("");

  const appendLog = (message) => {
    setLog((prev) => [
      { message, time: new Date().toLocaleTimeString() },
      ...prev,
    ]);
  };

  const refreshStatus = async () => {
    try {
      setError("");
      // Check backend health
      await apiFetch("/api/health");
      // Check AI health + attendance status
      const [aiHealth, aiStatus] = await Promise.all([
        apiFetch("/api/ai/health"),
        apiFetch("/api/ai/attendance/status"),
      ]);
      setStatus({
        attendance_running: Boolean(aiStatus.attendance_running),
        backendHealthy: true,
        aiHealthy: Boolean(aiHealth.ok),
      });
    } catch (err) {
      setStatus((prev) => ({
        ...prev,
        backendHealthy: false,
        aiHealthy: false,
      }));
      setError(err.message || "Failed to contact AI service");
    }
  };

  useEffect(() => {
    refreshStatus();
    const id = setInterval(refreshStatus, 5000);
    return () => clearInterval(id);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoadingAction(true);
    setError("");
    try {
      const res = await apiFetch("/api/ai/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      appendLog(res.message || "Employee registered via AI service");
      setForm({ employee_id: "", name: "" });
    } catch (err) {
      setError(err.message || "Failed to register employee");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleTrain = async () => {
    setLoadingAction(true);
    setError("");
    try {
      const res = await apiFetch("/api/ai/train", { method: "POST" });
      appendLog(res.message || "Model training triggered");
    } catch (err) {
      setError(err.message || "Failed to start training");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleStartAttendance = async () => {
    setLoadingAction(true);
    setError("");
    try {
      const res = await apiFetch("/api/ai/attendance/start", {
        method: "POST",
      });
      appendLog(res.message || "Attendance started");
      await refreshStatus();
    } catch (err) {
      setError(err.message || "Failed to start attendance");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleStopAttendance = async () => {
    setLoadingAction(true);
    setError("");
    try {
      const res = await apiFetch("/api/ai/attendance/stop", {
        method: "POST",
      });
      appendLog(res.message || "Attendance stopped");
      await refreshStatus();
    } catch (err) {
      setError(err.message || "Failed to stop attendance");
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <div className="ai-page">
      <div className="ai-page-header">
        <div>
          <h1>AI Smart Attendance</h1>
          <p>
            Manage face registration, model training and live attendance
            tracking powered by your Python FastAPI service.
          </p>
        </div>
        <div className="ai-status-badges">
          <span
            className={
              status.backendHealthy ? "status-pill ok" : "status-pill bad"
            }
          >
            Backend {status.backendHealthy ? "Online" : "Offline"}
          </span>
          <span
            className={status.aiHealthy ? "status-pill ok" : "status-pill bad"}
          >
            AI Service {status.aiHealthy ? "Online" : "Offline"}
          </span>
          <span
            className={
              status.attendance_running ? "status-pill ok" : "status-pill bad"
            }
          >
            Attendance{" "}
            {status.attendance_running ? "Running (Camera On)" : "Stopped"}
          </span>
        </div>
      </div>

      {error ? (
        <p className="ai-error">
          {error}
        </p>
      ) : null}

      <div className="ai-grid">
        <section className="ai-card">
          <h2>1. Register Employee</h2>
          <p>
            Capture 25 face samples for a new employee and store them for
            training.
          </p>
          <form className="ai-form" onSubmit={handleRegister}>
            <input
              type="text"
              name="employee_id"
              placeholder="Employee ID"
              value={form.employee_id}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="name"
              placeholder="Employee Name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <button
              className="ai-primary-btn"
              type="submit"
              disabled={loadingAction}
            >
              {loadingAction ? "Working..." : "Register & Capture"}
            </button>
          </form>
        </section>

        <section className="ai-card">
          <h2>2. Train Recognition Model</h2>
          <p>
            Train the LBPH face recognition model on all captured employee
            images.
          </p>
          <button
            className="ai-secondary-btn"
            type="button"
            onClick={handleTrain}
            disabled={loadingAction}
          >
            {loadingAction ? "Working..." : "Train Model"}
          </button>
        </section>

        <section className="ai-card">
          <h2>3. Live Attendance</h2>
          <p>
            Start or stop the Python attendance loop. This opens your system
            camera and writes recognized students to MongoDB / Excel.
          </p>
          <div className="ai-actions">
            <button
              className="ai-primary-btn"
              type="button"
              onClick={handleStartAttendance}
              disabled={loadingAction || status.attendance_running}
            >
              Start Attendance
            </button>
            <button
              className="ai-secondary-btn"
              type="button"
              onClick={handleStopAttendance}
              disabled={loadingAction || !status.attendance_running}
            >
              Stop Attendance
            </button>
          </div>
        </section>

        <section className="ai-card ai-log">
          <h2>Activity Log</h2>
          {log.length === 0 ? (
            <p className="ai-log-empty">No actions yet. Run a command above.</p>
          ) : (
            <ul>
              {log.map((entry, idx) => (
                <li key={idx}>
                  <span className="ai-log-time">{entry.time}</span>
                  <span className="ai-log-message">{entry.message}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default AIIntegration;
