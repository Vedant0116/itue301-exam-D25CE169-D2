// Small helper functions for parcels: charge, tracking ID and status rules.

const BASE_CHARGE = 50; // ₹50 for every parcel
const PER_KG_CHARGE = 20; // ₹20 for each kg
const EXPRESS_MULTIPLIER = 1.5; // express costs 1.5 times more
const MAX_WEIGHT_KG = 50; // heaviest parcel we accept

// Charge = (50 + 20 x weightKg), x 1.5 for express, then rounded
const calculateCharge = (weightKg, serviceType) => {
  let charge = BASE_CHARGE + PER_KG_CHARGE * weightKg;
  if (serviceType === "express") {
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

// Rule 1 (agent): a parcel moves forward exactly ONE step at a time:
//   Booked -> In Transit -> Out for Delivery -> Delivered
// This map says which status comes next. "Delivered" and "Cancelled" have no next step.
const NEXT_STATUS = {
  Booked: "In Transit",
  "In Transit": "Out for Delivery",
  "Out for Delivery": "Delivered",
};

// true if newStatus is exactly the next step after currentStatus
const isNextStatus = (currentStatus, newStatus) => {
  return NEXT_STATUS[currentStatus] === newStatus;
};

// Rule 2 (customer): the owner can cancel ONLY while the parcel is still "Booked"
const canCancel = (currentStatus) => currentStatus === "Booked";

module.exports = {
  calculateCharge,
  MAX_WEIGHT_KG,
  generateTrackingId,
  PARCEL_STATUSES,
  NEXT_STATUS,
  isNextStatus,
  canCancel,
};
