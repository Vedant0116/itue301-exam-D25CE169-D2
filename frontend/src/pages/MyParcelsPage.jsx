import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import ParcelCard from "../components/ParcelCard";
import Loader from "../components/Loader";

// Options for the status filter dropdown
const STATUS_OPTIONS = ["All", "Booked", "In Transit", "Out for Delivery", "Delivered", "Cancelled"];

function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [cancellingId, setCancellingId] = useState(null); // id of the parcel being cancelled
  const [message, setMessage] = useState("");

  // Load the logged-in user's parcels once, when the page opens.
  // api.js adds "Authorization: Bearer <token>" to the request for us.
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

  // Calls PATCH /parcels/:id/cancel and updates that parcel in the list
  const handleCancel = async (parcel) => {
    if (!window.confirm(`Cancel parcel ${parcel.trackingId}?`)) return;

    setError("");
    setMessage("");
    setCancellingId(parcel._id);
    try {
      const res = await api.patch(`/parcels/${parcel._id}/cancel`);
      const updated = res.data.parcel;
      // Replace the old parcel with the updated one
      setParcels(parcels.map((p) => (p._id === updated._id ? updated : p)));
      setMessage(`Parcel ${updated.trackingId} was cancelled`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel the parcel");
    } finally {
      setCancellingId(null);
    }
  };

  // Filtering happens during render, so it updates as soon as the dropdown changes
  const shownParcels =
    statusFilter === "All" ? parcels : parcels.filter((p) => p.status === statusFilter);

  return (
    <div className="page">
      <h2>My Parcels</h2>

      {loading && <Loader text="Loading parcels..." />}
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {!loading && parcels.length > 0 && (
        <div className="filter">
          <label htmlFor="statusFilter">Filter by status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <p className="muted">
            Showing {shownParcels.length} of {parcels.length} parcels
          </p>
        </div>
      )}

      {!loading && !error && parcels.length === 0 && (
        <p>
          You have not booked any parcels yet. <Link to="/book">Book one now</Link>
        </p>
      )}

      {!loading && parcels.length > 0 && shownParcels.length === 0 && (
        <p>No parcels with status "{statusFilter}".</p>
      )}

      {shownParcels.map((parcel) => (
        <ParcelCard
          key={parcel._id}
          parcel={parcel}
          onCancel={handleCancel}
          cancelling={cancellingId === parcel._id}
        />
      ))}
    </div>
  );
}

export default MyParcelsPage;
