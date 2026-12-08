// Small helper functions used when booking a parcel.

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

module.exports = { calculateCharge, generateTrackingId };
