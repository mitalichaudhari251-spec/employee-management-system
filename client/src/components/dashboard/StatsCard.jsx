import React from "react";
import "./statsCard.css";

const StatsCard = ({ title, value, icon, color }) => {
  return (
    <div className="stats-card" style={{ borderLeft: `5px solid ${color}` }}>
      <div className="stats-info">
        <p className="stats-title">{title}</p>
        <h2 className="stats-value">{value}</h2>
      </div>
      

      <div className="stats-icon" style={{ background: color }}>
        {icon}
      </div>
    </div>
  );
};

export default StatsCard;
