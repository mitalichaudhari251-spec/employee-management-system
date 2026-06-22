import React, { useEffect, useState } from "react";
import "./task.css";
import { apiFetch } from "../api/client";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch("/api/tasks");
        if (mounted) setTasks(data.tasks || []);
      } catch (err) {
        if (mounted) setError(err.message || "Failed to load tasks");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setError("");
    try {
      const data = await apiFetch("/api/tasks", {
        method: "POST",
        body: JSON.stringify({ title }),
      });
      setTasks((prev) => [data.task, ...prev]);
      setTitle("");
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Failed to add task");
    }
  };

  const cycleStatus = (status) => {
    if (status === "Pending") return "In Progress";
    if (status === "In Progress") return "Completed";
    return "Pending";
  };

  const handleToggleStatus = async (task) => {
    const nextStatus = cycleStatus(task.status);
    setError("");
    try {
      const data = await apiFetch(`/api/tasks/${task._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? data.task : t))
      );
    } catch (err) {
      setError(err.message || "Failed to update task");
    }
  };

  return (
    <div className="tasks-wrapper">
      <h1 className="page-title">Task Management</h1>

      <div className="tasks-header">
        <button className="add-task-btn" onClick={() => setShowForm(true)}>
          + Add Task
        </button>
      </div>

      {error ? (
        <p style={{ color: "#dc2626", marginTop: 8, marginBottom: 0 }}>
          {error}
        </p>
      ) : null}

      {showForm && (
        <form
          onSubmit={handleAddTask}
          style={{ marginTop: 16, display: "flex", gap: 8 }}
        >
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <button type="submit" className="add-task-btn">
            Save
          </button>
        </form>
      )}

      <div className="tasks-grid">
        {loading ? (
          <p>Loading...</p>
        ) : tasks.length === 0 ? (
          <p>No tasks yet.</p>
        ) : (
          tasks.map((task) => (
            <div
              key={task._id}
              className="task-card"
              onClick={() => handleToggleStatus(task)}
            >
              <h3>{task.title}</h3>
              <p className={`status ${task.status.replace(" ", "")}`}>
                {task.status}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Tasks;
