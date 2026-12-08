// Logic for booking parcels and listing the logged-in customer's parcels.
const Parcel = require("../models/Parcel");
const { calculateCharge, generateTrackingId } = require("../utils/parcelHelpers");

const phonePattern = /^[0-9]{10}$/;
const MAX_WEIGHT = 50; // kg

// Checks one person (sender or receiver). Returns an error message, or "" if all good.
const validatePerson = (person, label) => {
  if (!person || !person.name || !person.phone || !person.address) {
    return `Please fill in the ${label} name, phone and address`;
  }
  if (!phonePattern.test(person.phone)) {
    return `The ${label} phone number must be exactly 10 digits`;
  }
  return "";
};

// POST /api/v1/parcels (protected) - book a new parcel
const createParcel = async (req, res) => {
  try {
    const { sender, receiver, weight, deliveryType } = req.body || {};

    // 1. Validate the input
    const senderError = validatePerson(sender, "sender");
    if (senderError) return res.status(400).json({ message: senderError });

    const receiverError = validatePerson(receiver, "receiver");
    if (receiverError) return res.status(400).json({ message: receiverError });

    const weightNumber = Number(weight);
    if (!weight || isNaN(weightNumber) || weightNumber <= 0) {
      return res.status(400).json({ message: "Weight must be a number greater than 0" });
    }
    if (weightNumber > MAX_WEIGHT) {
      return res.status(400).json({ message: `Weight cannot be more than ${MAX_WEIGHT} kg` });
    }

    if (deliveryType !== "standard" && deliveryType !== "express") {
      return res.status(400).json({ message: "Delivery type must be standard or express" });
    }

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
    console.error("Create parcel error:", error.message);
    res.status(500).json({ message: "Server error, please try again later" });
  }
};

// GET /api/v1/parcels/my (protected) - only the logged-in customer's parcels
const getMyParcels = async (req, res) => {
  try {
    // Newest parcels first
    const parcels = await Parcel.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json({ count: parcels.length, parcels });
  } catch (error) {
    console.error("Get my parcels error:", error.message);
    res.status(500).json({ message: "Server error, please try again later" });
  }
};

module.exports = { createParcel, getMyParcels };
