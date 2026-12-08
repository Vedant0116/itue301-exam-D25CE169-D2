import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { calculateCharge } from "../utils/charge";

// Empty form values (used at the start)
const emptyForm = {
  senderName: "",
  senderPhone: "",
  senderAddress: "",
  receiverName: "",
  receiverPhone: "",
  receiverAddress: "",
  destinationCity: "",
  weight: "",
  deliveryType: "standard",
};

function BookParcelPage() {
  // Controlled form: every input's value comes from this state
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Recalculated on every render, so it updates live when weight or delivery type changes
  const charge = calculateCharge(form.weight, form.deliveryType);

  // Updates the matching field when the user types
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Basic checks before we call the backend
  const validate = () => {
    if (
      !form.senderName || !form.senderPhone || !form.senderAddress ||
      !form.receiverName || !form.receiverPhone || !form.receiverAddress ||
      !form.destinationCity.trim() || !form.weight
    ) {
      return "Please fill in all the fields";
    }
    if (!/^[0-9]{10}$/.test(form.senderPhone) || !/^[0-9]{10}$/.test(form.receiverPhone)) {
      return "Phone numbers must be exactly 10 digits";
    }
    if (Number(form.weight) <= 0) {
      return "Weight must be greater than 0";
    }
    if (Number(form.weight) > 50) {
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
        sender: { name: form.senderName, phone: form.senderPhone, address: form.senderAddress },
        receiver: { name: form.receiverName, phone: form.receiverPhone, address: form.receiverAddress },
        destinationCity: form.destinationCity,
        weight: Number(form.weight),
        deliveryType: form.deliveryType,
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
        <h3>Sender</h3>
        <label>Name</label>
        <input name="senderName" value={form.senderName} onChange={handleChange} />
        <label>Phone</label>
        <input name="senderPhone" value={form.senderPhone} onChange={handleChange} />
        <label>Address</label>
        <input name="senderAddress" value={form.senderAddress} onChange={handleChange} />

        <h3>Receiver</h3>
        <label>Name</label>
        <input name="receiverName" value={form.receiverName} onChange={handleChange} />
        <label>Phone</label>
        <input name="receiverPhone" value={form.receiverPhone} onChange={handleChange} />
        <label>Address</label>
        <input name="receiverAddress" value={form.receiverAddress} onChange={handleChange} />
        <label>Destination city</label>
        <input name="destinationCity" value={form.destinationCity} onChange={handleChange} required />

        <h3>Parcel</h3>
        <label>Weight (kg)</label>
        <input
          type="number"
          name="weight"
          min="0.1"
          max="50"
          step="0.1"
          value={form.weight}
          onChange={handleChange}
        />
        <label>Delivery type</label>
        <select name="deliveryType" value={form.deliveryType} onChange={handleChange}>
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
