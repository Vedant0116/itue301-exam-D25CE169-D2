import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Simple page shown after login.
function Home() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h2>Welcome, {user.name}!</h2>
      <p>You are logged in to SwiftParcel.</p>
      <p>Email: {user.email}</p>
      <p>Phone: {user.phone}</p>
      {user.role === "customer" && (
        <p>
          <Link to="/book">Book a parcel</Link> | <Link to="/my-parcels">View my parcels</Link>
        </p>
      )}
      {user.role === "agent" && (
        <p>
          <Link to="/agent">Open the Agent Panel</Link>
        </p>
      )}
    </div>
  );
}

export default Home;
