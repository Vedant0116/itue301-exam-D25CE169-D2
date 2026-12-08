import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { calculateCharge } from "../utils/charge";

// Empty form values (used at the start)
const emptyForm = {
  originHubId: "",
  destinationCity: "",
  weightKg: "",
  serviceType: "standard",
};

function BookParcelPage() {
  // Controlled form: every input's value comes from this state
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [hubs, setHubs] = useState([]); // operational hubs for the "Origin hub" dropdown

  // Load the hubs once when the page opens (GET /api/v1/hubs).
  // Only operational hubs can be chosen, because the backend rejects closed hubs.
  useEffect(() => {
    const loadHubs = async () => {
      try {
        const res = await api.get("/hubs");
        setHubs(res.data.hubs.filter((hub) => hub.isOperational));
      } catch (err) {
        setError(err.response?.data?.message || "Could not load hubs. Is the backend running?");
      }
    };
    loadHubs();
  }, []);

  // Recalculated on every render, so it updates live when weight or service type changes
  const charge = calculateCharge(form.weightKg, form.serviceType);

  // Updates the matching field when the user types
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Basic checks before we call the backend
  const validate = () => {
    if (!form.originHubId || !form.destinationCity.trim() || !form.weightKg) {
      return "Please fill in all the fields";
    }
    if (Number(form.weightKg) <= 0) {
      return "Weight must be greater than 0";
    }
    if (Number(form.weightKg) > 50) {
      return "Weight cannot be more than 50 kg";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading

    const message = validate();
    if (message) {
      setError(message);
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);
    try {
      // We do NOT send the charge. The backend calculates it.
      const res = await api.post("/parcels", {
        originHubId: form.originHubId,
        destinationCity: form.destinationCity,
        weightKg: Number(form.weightKg),
        serviceType: form.serviceType,
      });
      const parcel = res.data.parcel;
      setSuccess(`Parcel booked! Tracking ID: ${parcel.trackingId}, Charge: ₹${parcel.charge}`);
      setForm(emptyForm); // clear the form for the next booking
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Book a Parcel</h2>
      {error && <p className="error">{error}</p>}
      {success && (
        <p className="success">
          {success} <Link to="/my-parcels">View my parcels</Link>
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <h3>Parcel</h3>
        <label>Origin hub</label>
        <select name="originHubId" value={form.originHubId} onChange={handleChange} required>
          <option value="">-- Choose a hub --</option>
          {hubs.map((hub) => (
            <option key={hub._id} value={hub._id}>
              {hub.name} ({hub.city})
            </option>
          ))}
        </select>
        <label>Destination city</label>
        <input name="destinationCity" value={form.destinationCity} onChange={handleChange} required />
        <label>Weight (kg)</label>
        <input
          type="number"
          name="weightKg"
          min="0.1"
          max="50"
          step="0.1"
          value={form.weightKg}
          onChange={handleChange}
        />
        <label>Service type</label>
        <select name="serviceType" value={form.serviceType} onChange={handleChange}>
          <option value="standard">Standard</option>
          <option value="express">Express (1.5x)</option>
        </select>

        {/* Live charge preview */}
        <p className="charge">Delivery charge: ₹{charge}</p>

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Book Parcel"}
        </button>
      </form>
    </div>
  );
}

export default BookParcelPage;
