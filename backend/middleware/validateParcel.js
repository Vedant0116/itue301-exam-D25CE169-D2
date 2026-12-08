// validateParcel: checks the parcel booking form before it reaches the controller.
// If something is wrong it sends a 400 error; otherwise it calls next().
const mongoose = require("mongoose");
const { MAX_WEIGHT_KG } = require("../utils/parcelHelpers");

const phonePattern = /^[0-9]{10}$/;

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

const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType, sender, receiver } = req.body || {};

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

  const senderError = validatePerson(sender, "sender");
  if (senderError) return res.status(400).json({ message: senderError });

  const receiverError = validatePerson(receiver, "receiver");
  if (receiverError) return res.status(400).json({ message: receiverError });

  next(); // everything is valid, go to the controller
};

module.exports = validateParcel;
