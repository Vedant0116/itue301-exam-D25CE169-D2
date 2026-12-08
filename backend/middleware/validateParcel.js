// validateParcel: checks the parcel booking form before it reaches the controller.
// If something is wrong it sends a 400 error; otherwise it calls next().
const mongoose = require("mongoose");
const { MAX_WEIGHT_KG } = require("../utils/parcelHelpers");

const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

  // originHubId must be a real MongoDB id (the controller checks the hub exists and is open)
  if (!originHubId) {
    return res.status(400).json({ message: "Please choose an origin hub" });
  }
  if (!mongoose.isValidObjectId(originHubId)) {
    return res.status(400).json({ message: "Invalid origin hub id" });
  }

  // destinationCity is required and cannot be empty or only spaces
  if (typeof destinationCity !== "string" || destinationCity.trim() === "") {
    return res.status(400).json({ message: "Please enter the destination city" });
  }

  const weightNumber = Number(weightKg);
  if (!weightKg || isNaN(weightNumber) || weightNumber <= 0) {
    return res.status(400).json({ message: "Weight (kg) must be a number greater than 0" });
  }
  if (weightNumber > MAX_WEIGHT_KG) {
    return res.status(400).json({ message: `Weight cannot be more than ${MAX_WEIGHT_KG} kg` });
  }

  if (serviceType !== "standard" && serviceType !== "express") {
    return res.status(400).json({ message: "Service type must be standard or express" });
  }

  next(); // everything is valid, go to the controller
};

module.exports = validateParcel;
