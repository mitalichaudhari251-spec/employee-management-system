import { NavLink } from "react-router-dom";
import "./layout.css";

const Sidebar = () => {
  return (
    <div className="sidebar">
      <h2>EMS Panel</h2>
      <ul>
        <li>
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? "active" : ""}>
            Dashboard
          </NavLink>
        </li>

        <li>
          <NavLink to="/employees" className={({ isActive }) => isActive ? "active" : ""}>
            Employees
          </NavLink>
        </li>

        <li>
          <NavLink to="/attendance" className={({ isActive }) => isActive ? "active" : ""}>
            Attendance
          </NavLink>
        </li>

        <li>
          <NavLink to="/payroll" className={({ isActive }) => isActive ? "active" : ""}>
            Payroll
          </NavLink>
        </li>

        <li>
          <NavLink to="/tasks" className={({ isActive }) => isActive ? "active" : ""}>
            Tasks
          </NavLink>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
