import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./login.css";
import Input from "../components/common/Input";
import { apiFetch, setToken } from "../api/client";

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setToken(data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Create your EMS account</h2>

        <form onSubmit={handleSubmit}>
          <Input
            label="Name"
            name="name"
            placeholder="Enter Name"
            value={form.name}
            onChange={handleChange}
          />

          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="Enter Email"
            value={form.email}
            onChange={handleChange}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Enter Password (min 6 chars)"
            value={form.password}
            onChange={handleChange}
          />

          {error ? (
            <p style={{ color: "#dc2626", marginTop: 8, marginBottom: 0 }}>
              {error}
            </p>
          ) : null}

          <button type="submit" className="login-btn">
            {loading ? "Creating account..." : "Signup"}
          </button>

          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
