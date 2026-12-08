// validateParcel: checks the parcel booking form before it reaches the controller.
// If something is wrong it sends a 400 error; otherwise it calls next().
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

const validateParcel = (req, res, next) => {
  const { sender, receiver, weight, deliveryType, destinationCity } = req.body || {};

  const senderError = validatePerson(sender, "sender");
  if (senderError) return res.status(400).json({ message: senderError });

  const receiverError = validatePerson(receiver, "receiver");
  if (receiverError) return res.status(400).json({ message: receiverError });

  // destinationCity is required and cannot be empty or only spaces
  if (typeof destinationCity !== "string" || destinationCity.trim() === "") {
    return res.status(400).json({ message: "Please enter the destination city" });
  }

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

  next(); // everything is valid, go to the controller
};

module.exports = validateParcel;
