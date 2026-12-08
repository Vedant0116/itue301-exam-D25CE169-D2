// Logic for booking parcels and listing the logged-in customer's parcels.
const Parcel = require("../models/Parcel");
const { calculateCharge, generateTrackingId } = require("../utils/parcelHelpers");

// POST /api/v1/parcels (protected) - book a new parcel
const createParcel = async (req, res, next) => {
  try {
    const { sender, receiver, weight, deliveryType } = req.body;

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
      weight: weightNumber,
      deliveryType,
      charge,
      trackingId,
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

module.exports = { createParcel, getMyParcels };
