// Same formula as the backend, used only to SHOW the charge live while typing.
// The backend calculates the real charge when the parcel is booked.
export function calculateCharge(weight, deliveryType) {
  const kg = Number(weight);
  if (!kg || kg <= 0) return 0;

  let charge = 50 + 20 * kg; // ₹50 base + ₹20 per kg
  if (deliveryType === "express") {
    charge = charge * 1.5; // express multiplier
  }
  return Math.round(charge);
}
