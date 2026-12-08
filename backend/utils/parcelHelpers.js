// Small helper functions for parcels: charge, tracking ID and status rules.

const BASE_CHARGE = 50; // ₹50 for every parcel
const PER_KG_CHARGE = 20; // ₹20 for each kg
const EXPRESS_MULTIPLIER = 1.5; // express costs 1.5 times more

// Charge = (50 + 20 x weight), x 1.5 for express, then rounded
const calculateCharge = (weight, deliveryType) => {
  let charge = BASE_CHARGE + PER_KG_CHARGE * weight;
  if (deliveryType === "express") {
    charge = charge * EXPRESS_MULTIPLIER;
  }
  return Math.round(charge);
};

// Makes a tracking ID like "SP1733650000000123":
// "SP" + current time in milliseconds + 3 random digits
const generateTrackingId = () => {
  const randomPart = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `SP${Date.now()}${randomPart}`;
};

// ---------- Parcel status rules ----------
// Every status a parcel can have
const PARCEL_STATUSES = ["Booked", "In Transit", "Out for Delivery", "Delivered", "Cancelled"];

// Which status can come next. A parcel moves forward one step at a time:
//   Booked -> In Transit -> Out for Delivery -> Delivered
// The customer can cancel ONLY while it is still "Booked".
// "Delivered" and "Cancelled" are final: nothing can change after that.
const NEXT_STATUS = {
  Booked: ["In Transit", "Cancelled"],
  "In Transit": ["Out for Delivery"],
  "Out for Delivery": ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

// true if a parcel is allowed to go from currentStatus to newStatus
const canChangeStatus = (currentStatus, newStatus) => {
  return NEXT_STATUS[currentStatus].includes(newStatus);
};

module.exports = {
  calculateCharge,
  generateTrackingId,
  PARCEL_STATUSES,
  NEXT_STATUS,
  canChangeStatus,
};
