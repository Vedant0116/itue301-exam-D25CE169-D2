import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">SwiftParcel</Link>
      <div>
        {isLoggedIn ? (
          <>
            {/* Only customers book parcels */}
            {user.role === "customer" && (
              <>
                <Link to="/book">Book Parcel</Link>
                <Link to="/my-parcels">My Parcels</Link>
              </>
            )}
            {/* Only agents see the Agent Panel link */}
            {user.role === "agent" && <Link to="/agent">Agent Panel</Link>}
            <span>Hi, {user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
