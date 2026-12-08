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

// Customer only: book a parcel (agents and admins get 403).
// The form is checked by validateParcel after the role check.
router.post("/", authGuard, authorize("customer"), validateParcel, createParcel);

// Customer only: list my own parcels (agents and admins get 403).
// "/my" must come BEFORE "/:id", otherwise Express would treat "my" as an id.
router.get("/my", authGuard, authorize("customer"), getMyParcels);

// Agent: list every parcel (used by the Agent Panel)
router.get("/", authGuard, authorize("agent"), getAllParcels);

// Owner or agent: see one parcel
router.get("/:id", authGuard, getParcelById);

// Owner: cancel my parcel (only while it is "Booked")
router.patch("/:id/cancel", authGuard, cancelParcel);

// Agent only: move a parcel one step forward (customers and admins get 403)
router.patch("/:id/status", authGuard, authorize("agent"), validateStatus, updateParcelStatus);

module.exports = router;
