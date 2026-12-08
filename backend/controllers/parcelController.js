// Logic for booking, listing, cancelling and updating parcels.
const Parcel = require("../models/Parcel");
const parcelEvents = require("../events/parcelEvents");
const {
  calculateCharge,
  generateTrackingId,
  isNextStatus,
  canCancel,
  NEXT_STATUS,
} = require("../utils/parcelHelpers");

// true if the logged-in user is the customer who booked this parcel
const isOwner = (parcel, user) => parcel.customer.toString() === user._id.toString();

// POST /api/v1/parcels (protected) - book a new parcel
const createParcel = async (req, res, next) => {
  try {
    const { sender, receiver, weight, deliveryType, destinationCity } = req.body;

    // 1. The input was already checked by the validateParcel middleware
    const weightNumber = Number(weight);

    // 2. Calculate the charge on the backend (we never trust a charge sent by the browser)
    const charge = calculateCharge(weightNumber, deliveryType);

    // 3. Make a tracking ID that no other parcel is using
    let trackingId = generateTrackingId();
    while (await Parcel.exists({ trackingId })) {
      trackingId = generateTrackingId();
    }

    // 4. Save the parcel, linked to the logged-in customer
    const parcel = await Parcel.create({
      customer: req.user._id,
      sender: { name: sender.name, phone: sender.phone, address: sender.address },
      receiver: { name: receiver.name, phone: receiver.phone, address: receiver.address },
      // If no city is sent, use the receiver's address instead
      destinationCity: destinationCity || receiver.address,
      weight: weightNumber,
      deliveryType,
      charge,
      trackingId,
    });

    // 5. Tell the listeners that a parcel was booked.
    // emit() only starts the listener; the 2-second SMS runs in the background,
    // so we do NOT wait for it before sending the response.
    parcelEvents.emit("parcel-booked", {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: req.user.email,
    });

    res.status(201).json({ message: "Parcel booked successfully", parcel });
  } catch (error) {
    next(error); // send the error to errorHandler
  }
};

// GET /api/v1/parcels/my (protected) - only the logged-in customer's parcels
const getMyParcels = async (req, res, next) => {
  try {
    // Newest parcels first
    const parcels = await Parcel.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json({ count: parcels.length, parcels });
  } catch (error) {
    next(error); // send the error to errorHandler
  }
};

// GET /api/v1/parcels (agent only) - every parcel, for the Agent Panel
const getAllParcels = async (req, res, next) => {
  try {
    // populate -> also send the customer's name and email instead of only their id
    const parcels = await Parcel.find()
      .populate("customer", "name email")
      .sort({ createdAt: -1 });
    res.json({ count: parcels.length, parcels });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/parcels/:id (protected) - one parcel.
// A customer can only see their OWN parcel. An agent can see any parcel.
const getParcelById = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: "Parcel not found" });
    }

    if (req.user.role !== "agent" && !isOwner(parcel, req.user)) {
      return res.status(403).json({ message: "You can only view your own parcels" });
    }

    res.json({ parcel });
  } catch (error) {
    next(error); // invalid id -> 400 in errorHandler
  }
};

// PATCH /api/v1/parcels/:id/cancel (protected) - the owner cancels their parcel
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: "Parcel not found" });
    }

    // 1. Only the customer who booked it can cancel it
    if (!isOwner(parcel, req.user)) {
      return res.status(403).json({ message: "You can only cancel your own parcels" });
    }

    // 2. Status rule: cancelling is allowed only while the parcel is still "Booked"
    if (!canCancel(parcel.status)) {
      return res.status(400).json({
        message: `Parcel cannot be cancelled because it is already "${parcel.status}". Only Booked parcels can be cancelled.`,
      });
    }

    parcel.status = "Cancelled";
    await parcel.save();

    res.json({ message: "Parcel cancelled successfully", parcel });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/parcels/:id/status (agent only) - move a parcel one step forward
const updateParcelStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // already checked by validateStatus

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: "Parcel not found" });
    }

    // Cancelling is not an agent's job: only the owner can cancel (PATCH /:id/cancel)
    if (status === "Cancelled") {
      return res
        .status(400)
        .json({ message: "Agents cannot cancel parcels. Only the customer can cancel a Booked parcel." });
    }

    // Status rule: only the next step is allowed (see utils/parcelHelpers.js)
    if (!isNextStatus(parcel.status, status)) {
      const next = NEXT_STATUS[parcel.status]; // undefined for Delivered / Cancelled
      return res.status(400).json({
        message: next
          ? `Cannot change status from "${parcel.status}" to "${status}". The next status must be "${next}".`
          : `Parcel is already "${parcel.status}", its status cannot change any more`,
      });
    }

    parcel.status = status;
    await parcel.save();

    res.json({ message: "Parcel status updated", parcel });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createParcel,
  getMyParcels,
  getAllParcels,
  getParcelById,
  cancelParcel,
  updateParcelStatus,
};
