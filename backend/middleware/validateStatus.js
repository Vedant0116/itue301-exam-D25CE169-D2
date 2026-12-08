// validateStatus: checks the body of PATCH /api/v1/parcels/:id/status
// before it reaches the controller. Sends 400 if the status is missing or unknown.
const { PARCEL_STATUSES } = require("../utils/parcelHelpers");

const validateStatus = (req, res, next) => {
  const { status } = req.body || {};

  if (!status) {
    return res.status(400).json({ message: "Please send the new status" });
  }

  if (!PARCEL_STATUSES.includes(status)) {
    return res
      .status(400)
      .json({ message: `Status must be one of: ${PARCEL_STATUSES.join(", ")}` });
  }

  next(); // status looks fine, go to the controller
};

module.exports = validateStatus;
