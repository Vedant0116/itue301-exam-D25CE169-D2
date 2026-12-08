import { useAuth } from "../context/AuthContext";

// Simple page shown after login. Parcel booking will be added here later.
function Home() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h2>Welcome, {user.name}!</h2>
      <p>You are logged in to SwiftParcel.</p>
      <p>Email: {user.email}</p>
      <p>Phone: {user.phone}</p>
    </div>
  );
}

export default Home;
