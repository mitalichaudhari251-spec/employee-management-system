import React from "react";
import { Link } from "react-router-dom";
import "./layout.css";

const Layout = ({ children }) => {
  return (
    <div className="layout">
      
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">AI</h2>
        <ul>
          <li><Link to="/dashboard">Dashboard</Link></li>
          <li><Link to="/employees">Employees</Link></li>
          <li><Link to="/attendance">Attendance</Link></li>
          <li><Link to="/payroll">Payroll</Link></li>
          <li><Link to="/tasks">Tasks</Link></li>
          <li><Link to="/ai-integration">AI Integration</Link></li>
        </ul>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {children}
      </div>

    </div>
  );
};

export default Layout;
