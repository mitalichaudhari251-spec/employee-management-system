import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PayrollSummary from "../components/dashboard/PayrollSummary";
import StatsCard from "../components/dashboard/StatsCard";
import { apiFetch } from "../api/client";

import "./dashboard.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Dashboard = () => {
  const [summary, setSummary] = useState({
    totalEmployees: 0,
    presentToday: 0,
    pendingTasks: 0,
  });
  const [weekly, setWeekly] = useState([]);
  const [activity, setActivity] = useState([]);
  const [error, setError] = useState("");

  const totalEmployeesLabel = useMemo(
    () => summary.totalEmployees.toString(),
    [summary.totalEmployees]
  );
  const presentTodayLabel = useMemo(
    () => summary.presentToday.toString(),
    [summary.presentToday]
  );
  const pendingTasksLabel = useMemo(
    () => summary.pendingTasks.toString(),
    [summary.pendingTasks]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      setError("");
      try {
        const [summaryData, weeklyData, activityData] = await Promise.all([
          apiFetch("/api/dashboard/summary"),
          apiFetch("/api/dashboard/weekly-attendance"),
          apiFetch("/api/dashboard/recent-activity"),
        ]);
        if (!mounted) return;
        setSummary({
          totalEmployees: summaryData.totalEmployees || 0,
          presentToday: summaryData.presentToday || 0,
          pendingTasks: summaryData.pendingTasks || 0,
        });
        setWeekly(weeklyData.points || []);
        setActivity(activityData.items || []);
      } catch (err) {
        if (mounted) setError(err.message || "Failed to load dashboard data");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="dashboard-wrapper">

      {/* Sidebar */}
      <aside className="sidebar">
  <h2> Panel</h2>
  <ul>
    <li><Link to="/dashboard">Dashboard</Link></li>
    <li><Link to="/employees">Employees</Link></li>
    <li><Link to="/attendance">Attendance</Link></li>
    <li><Link to="/payroll">Payroll</Link></li>
    <li><Link to="/tasks">Tasks</Link></li>
  </ul>
</aside>


      {/* Main Content */}
      <div className="dashboard-content">
        <h1>Dashboard Overview</h1>
        {error ? (
          <p style={{ color: "#dc2626", marginTop: 4 }}>{error}</p>
        ) : null}
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
  <StatsCard 
    title="Total Employees" 
    value={totalEmployeesLabel}
    icon="👥" 
    color="#2563eb" 
  />

  <StatsCard 
    title="Present Today" 
    value={presentTodayLabel}
    icon="✅" 
    color="#16a34a" 
  />

  <StatsCard 
    title="Pending Tasks" 
    value={pendingTasksLabel}
    icon="📋" 
    color="#dc2626" 
  />
</div>


        
        <PayrollSummary />
        {/* Chart Section */}
        <div className="chart-section">
          <h2>Weekly Attendance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weekly}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="attendance" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      {/* Recent Activity */}
<div className="activity-section">
  <h2>Recent Activities</h2>

  <table className="activity-table">
    <thead>
      <tr>
        <th>Employee</th>
        <th>Action</th>
        <th>Date</th>
        <th>Status</th>
      </tr>
    </thead>

    <tbody>
      {activity.length === 0 ? (
        <tr>
          <td colSpan="4">No recent activity yet.</td>
        </tr>
      ) : (
        activity.map((item, idx) => (
          <tr key={idx}>
            <td>{item.employee}</td>
            <td>{item.action}</td>
            <td>{item.date}</td>
            <td className={`status ${item.status === "Completed" ? "success" : "pending"}`}>
              {item.status}
            </td>
          </tr>
        ))
      )}
    </tbody>
  </table>
</div>

      </div>

    </div>
  );
};

export default Dashboard;
