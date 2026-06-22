import { Link } from "react-router-dom";
import "./navbar.css";
import { getToken, setToken } from "../../api/client";

const Navbar = () => {
  const isLoggedIn = Boolean(getToken());

  const handleLogout = () => {
    setToken(null);
    window.location.href = "/login";
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="logo">
          <Link to="/">Emplyees Management System</Link>
        </div>

        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/dashboard">Dashboard</Link></li>
          <li><Link to="/ai-integration">AI</Link></li>
          {isLoggedIn ? (
            <li>
              <button type="button" className="login-btn" onClick={handleLogout}>
                Logout
              </button>
            </li>
          ) : (
            <li><Link to="/login" className="login-btn">Login</Link></li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
