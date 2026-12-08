// Reusable card that shows the details of one parcel.
function ParcelCard({ parcel }) {
  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <strong>{parcel.trackingId}</strong>
        <span className="status">{parcel.status}</span>
      </div>

      <p>
        <b>From:</b> {parcel.sender.name} ({parcel.sender.phone}), {parcel.sender.address}
      </p>
      <p>
        <b>To:</b> {parcel.receiver.name} ({parcel.receiver.phone}), {parcel.receiver.address}
      </p>
      <p>
        <b>Weight:</b> {parcel.weight} kg &nbsp;|&nbsp; <b>Delivery:</b>{" "}
        {parcel.deliveryType === "express" ? "Express" : "Standard"}
      </p>
      <p>
        <b>Charge:</b> ₹{parcel.charge}
      </p>
      <p className="muted">Booked on {new Date(parcel.createdAt).toLocaleString()}</p>
    </div>
  );
}

export default ParcelCard;
