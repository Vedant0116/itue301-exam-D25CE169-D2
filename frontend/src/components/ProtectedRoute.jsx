// Shows the page only if the user is logged in, otherwise sends them to /login.
// If "role" is given (for example role="agent" or role="customer"), only that role can open the page.
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, role }) {
  const { isLoggedIn, user } = useAuth();

  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }

  // Logged in, but not allowed (e.g. a customer opening the agent page)
  if (role && user.role !== role) {
    return <Navigate to="/" />;
  }

  return children;
}

export default ProtectedRoute;
