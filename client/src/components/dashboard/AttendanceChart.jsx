import React from "react";
import "./attendance.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const Attendance = () => {
  const data = [
    { day: "Mon", present: 90 },
    { day: "Tue", present: 95 },
    { day: "Wed", present: 88 },
    { day: "Thu", present: 96 },
    { day: "Fri", present: 92 },
  ];

  return (
    <div className="attendance-wrapper">
      <h1 className="attendance-title">Attendance Overview</h1>

      <div className="attendance-card">
        <h2>Weekly Attendance</h2>

        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="present" fill="#2563eb" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Attendance;
