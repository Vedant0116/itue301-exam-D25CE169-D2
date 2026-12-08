// AgentPanel: agent-only screen to see every parcel and move it to its next status.
// It is loaded with React.lazy in App.jsx, so its code is only downloaded when needed.
import { useEffect, useState } from "react";
import api from "../api";
import Loader from "./Loader";

// Same rules as the backend (backend/utils/parcelHelpers.js).
// Cancelling is done by the customer, so the panel only moves parcels forward.
const NEXT_STATUS = {
  Booked: "In Transit",
  "In Transit": "Out for Delivery",
  "Out for Delivery": "Delivered",
};

function AgentPanel() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Load all parcels (agent-only API)
  useEffect(() => {
    const loadParcels = async () => {
      try {
        const res = await api.get("/parcels");
        setParcels(res.data.parcels);
      } catch (err) {
        setError(err.response?.data?.message || "Cannot reach the server. Is the backend running?");
      } finally {
        setLoading(false);
      }
    };
    loadParcels();
  }, []);

  // Calls PATCH /parcels/:id/status with the next status
  const updateStatus = async (parcel, newStatus) => {
    setError("");
    setMessage("");
    setUpdatingId(parcel._id);
    try {
      const res = await api.patch(`/parcels/${parcel._id}/status`, { status: newStatus });
      const updated = res.data.parcel;
      // Keep the customer name we already have (the update response only has the id)
      setParcels(
        parcels.map((p) => (p._id === updated._id ? { ...updated, customerId: p.customerId } : p))
      );
      setMessage(`${updated.trackingId} is now "${updated.status}"`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update the status");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <Loader text="Loading all parcels..." />;

  return (
    <div className="page wide">
      <h2>Agent Panel</h2>
      <p className="muted">Move each parcel to its next status.</p>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {parcels.length === 0 ? (
        <p>No parcels have been booked yet.</p>
      ) : (
        <table className="agent-table">
          <thead>
            <tr>
              <th>Tracking ID</th>
              <th>Customer</th>
              <th>Origin hub</th>
              <th>Destination city</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {parcels.map((parcel) => {
              const next = NEXT_STATUS[parcel.status]; // undefined if Delivered or Cancelled
              return (
                <tr key={parcel._id}>
                  <td>{parcel.trackingId}</td>
                  <td>{parcel.customerId?.name || "-"}</td>
                  <td>{parcel.originHubId?.name || "-"}</td>
                  <td>{parcel.destinationCity}</td>
                  <td>{parcel.status}</td>
                  <td>
                    {next ? (
                      <button
                        className="small-button"
                        onClick={() => updateStatus(parcel, next)}
                        disabled={updatingId === parcel._id}
                      >
                        {updatingId === parcel._id ? "Saving..." : `Mark ${next}`}
                      </button>
                    ) : (
                      <span className="muted">No action</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AgentPanel;
