import React, { useEffect, useState } from "react";
import "./employee.css";
import { apiFetch } from "../api/client";


const Employees = () => {

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    dept: "",
    role: "",
    email: ""
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch("/api/employees");
        if (mounted) setEmployees(data.employees || []);
      } catch (err) {
        if (mounted) setError(err.message || "Failed to load employees");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await apiFetch("/api/employees", {
        method: "POST",
        body: JSON.stringify({ ...formData, status: "Active" }),
      });
      setEmployees((prev) => [data.employee, ...prev]);
      setFormData({ name: "", dept: "", role: "", email: "" });
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Failed to add employee");
    }
  };
  const handleDelete = async (id) => {
    setError("");
    try {
      await apiFetch(`/api/employees/${id}`, { method: "DELETE" });
      setEmployees((prev) => prev.filter((e) => e._id !== id));
    } catch (err) {
      setError(err.message || "Failed to delete employee");
    }
  };

  return (
    <div className="employees-container">
      <div className="employees-header">
        <h1>Employee Management</h1>
        <button className="add-btn" onClick={() => setShowForm(true)}>
          + Add Employee
        </button>
      </div>

      {error ? (
        <p style={{ color: "#dc2626", marginTop: 8, marginBottom: 0 }}>
          {error}
        </p>
      ) : null}

      {showForm && (
        <form className="employee-form" onSubmit={handleSubmit}>
          <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} required />
          <input type="text" name="dept" placeholder="Department" value={formData.dept} onChange={handleChange} required />
          <input type="text" name="role" placeholder="Role" value={formData.role} onChange={handleChange} required />
          <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
          <button type="submit">Save</button>
        </form>
      )}

      <table className="employee-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Department</th>
            <th>Role</th>
            <th>Email</th>
            <th>Status</th>
            <th>Actions</th>

          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="6">Loading...</td>
            </tr>
          ) : employees.length === 0 ? (
            <tr>
              <td colSpan="6">No employees yet.</td>
            </tr>
          ) : employees.map((emp) => (
            <tr key={emp._id}>
              <td>{emp.name}</td>
              <td>{emp.dept}</td>
              <td>{emp.role}</td>
              <td>{emp.email}</td>
              <td className="active">{emp.status}</td><td>
  <button 
    className="delete-btn" 
    onClick={() => handleDelete(emp._id)}
  >
    Delete
  </button>
</td>

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Employees;
