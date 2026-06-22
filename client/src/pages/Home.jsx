import "./home.css";
import { useNavigate } from "react-router-dom";

export default function Hero() {
  const navigate = useNavigate();

  const handleScrollToFeatures = () => {
    const section = document.getElementById("features");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="hero">
      <div className="hero-blur-1"></div>
      <div className="hero-blur-2"></div>

      <div className="container hero-container">
        {/* LEFT CONTENT */}
        <div className="hero-content">
          <span className="hero-badge">
            AI-Ready Employment Management System
          </span>

          <h1>
            Transform Your Workforce <br />
            With <span>Smart HR Automation</span>
          </h1>

          <p>
            Manage employees, automate payroll, and enable AI-based attendance 
            with a scalable modular MERN architecture built for the future.
          </p>

          <div className="hero-buttons">
            
            {/* Get Started → Login */}
            <button 
              className="btn-primary"
              onClick={() => navigate("/login")}
            >
              Get Started
            </button>

            {/* Request Demo → Scroll */}
            <button 
              className="btn-secondary"
              onClick={handleScrollToFeatures}
            >
              Request Demo
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <h3>120+</h3>
              <p>Employees Managed</p>
            </div>
            <div>
              <h3>98%</h3>
              <p>Attendance Accuracy</p>
            </div>
            <div>
              <h3>AI</h3>
              <p>Integration Ready</p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE DASHBOARD PREVIEW */}
        <div className="hero-visual">
          <div className="glass-dashboard">
            <div className="dashboard-header">
              <div className="dot red"></div>
              <div className="dot yellow"></div>
              <div className="dot green"></div>
            </div>

            <div className="dashboard-content">
              <div className="dashboard-card">
                <h4>Total Employees</h4>
                <span>124</span>
              </div>

              <div className="dashboard-card">
                <h4>Present Today</h4>
                <span>118</span>
              </div>

              <div className="dashboard-card full">
                <h4>Payroll Summary</h4>
                <div className="fake-bar"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}