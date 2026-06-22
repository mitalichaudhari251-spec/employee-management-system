import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./login.css";
import Input from "../components/common/Input";
import { apiFetch, setToken } from "../api/client";

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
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
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setToken(data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Login to EMS AI</h2>

        <form onSubmit={handleSubmit}>
          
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
            placeholder="Enter Password"
            value={form.password}
            onChange={handleChange}
          />

          {error ? (
            <p style={{ color: "#dc2626", marginTop: 8, marginBottom: 0 }}>
              {error}
            </p>
          ) : null}

          <button type="submit" className="login-btn">
            {loading ? "Logging in..." : "Login"}
          </button>
          <p>
  Don't have an account? <Link to="/signup">Signup</Link>
</p>
        </form>

      </div>
    </div>
  );
};

export default Login;
