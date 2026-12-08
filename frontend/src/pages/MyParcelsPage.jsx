import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import ParcelCard from "../components/ParcelCard";

function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load the logged-in user's parcels once, when the page opens
  useEffect(() => {
    const loadParcels = async () => {
      try {
        const res = await api.get("/parcels/my");
        setParcels(res.data.parcels);
      } catch (err) {
        setError(err.response?.data?.message || "Cannot reach the server. Is the backend running?");
      } finally {
        setLoading(false);
      }
    };
    loadParcels();
  }, []);

  return (
    <div className="page">
      <h2>My Parcels</h2>

      {loading && <p>Loading parcels...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && parcels.length === 0 && (
        <p>
          You have not booked any parcels yet. <Link to="/book">Book one now</Link>
        </p>
      )}

      {parcels.map((parcel) => (
        <ParcelCard key={parcel._id} parcel={parcel} />
      ))}
    </div>
  );
}

export default MyParcelsPage;
