import { Navigate } from "react-router-dom";
import { getToken } from "../api/client";

function ProtectedRoute({ children }) {
  const isLoggedIn = Boolean(getToken());

  return isLoggedIn ? children : <Navigate to="/login" />;
}

export default ProtectedRoute;
