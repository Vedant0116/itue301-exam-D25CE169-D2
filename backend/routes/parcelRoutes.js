// Routes for parcels: /api/v1/parcels/...
const express = require("express");
const {
  createParcel,
  getMyParcels,
  getAllParcels,
  getParcelById,
  cancelParcel,
  updateParcelStatus,
} = require("../controllers/parcelController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");
const validateStatus = require("../middleware/validateStatus");

const router = express.Router();

// Every parcel route needs a logged-in user (valid JWT).

// Customer: book a parcel (the form is checked first by validateParcel)
router.post("/", authGuard, validateParcel, createParcel);

// Customer: list my own parcels.
// "/my" must come BEFORE "/:id", otherwise Express would treat "my" as an id.
router.get("/my", authGuard, getMyParcels);

// Admin: list every parcel (used by the Agent Panel)
router.get("/", authGuard, authorize("admin"), getAllParcels);

// Owner or admin: see one parcel
router.get("/:id", authGuard, getParcelById);

// Owner: cancel my parcel (only while it is "Booked")
router.patch("/:id/cancel", authGuard, cancelParcel);

// Admin: change a parcel's status
router.patch("/:id/status", authGuard, authorize("admin"), validateStatus, updateParcelStatus);

module.exports = router;
