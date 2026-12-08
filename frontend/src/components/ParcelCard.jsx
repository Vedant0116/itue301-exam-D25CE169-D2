// Reusable card that shows the details of one parcel.
// If an onCancel function is passed AND the parcel is still "Booked",
// a Cancel button is shown.
function ParcelCard({ parcel, onCancel, cancelling }) {
  const canCancel = onCancel && parcel.status === "Booked";

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <strong>{parcel.trackingId}</strong>
        {/* e.g. class "status status-cancelled" so each status gets its own colour */}
        <span className={`status status-${parcel.status.replaceAll(" ", "-").toLowerCase()}`}>
          {parcel.status}
        </span>
      </div>

      <p>
        <b>From:</b> {parcel.sender.name} ({parcel.sender.phone}), {parcel.sender.address}
      </p>
      <p>
        <b>To:</b> {parcel.receiver.name} ({parcel.receiver.phone}), {parcel.receiver.address}
      </p>
      <p>
        {/* originHubId is "populated" by the backend, so it has the hub's name and city */}
        <b>Origin hub:</b>{" "}
        {parcel.originHubId ? `${parcel.originHubId.name} (${parcel.originHubId.city})` : "-"}
        &nbsp;|&nbsp; <b>Destination city:</b> {parcel.destinationCity}
      </p>
      <p>
        <b>Weight:</b> {parcel.weightKg} kg &nbsp;|&nbsp; <b>Service:</b>{" "}
        {parcel.serviceType === "express" ? "Express" : "Standard"}
      </p>
      <p>
        <b>Charge:</b> ₹{parcel.charge}
      </p>
      <p className="muted">Booked on {new Date(parcel.createdAt).toLocaleString()}</p>

      {canCancel && (
        <button className="cancel-button" onClick={() => onCancel(parcel)} disabled={cancelling}>
          {cancelling ? "Cancelling..." : "Cancel Parcel"}
        </button>
      )}
    </div>
  );
}

export default ParcelCard;
