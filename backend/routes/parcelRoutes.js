// Routes for parcels: /api/v1/parcels/...
const express = require("express");
const { createParcel, getMyParcels } = require("../controllers/parcelController");
const authGuard = require("../middleware/authGuard");
const validateParcel = require("../middleware/validateParcel");

const router = express.Router();

// Both routes need a logged-in customer (valid JWT).
// Booking also checks the form first with validateParcel.
router.post("/", authGuard, validateParcel, createParcel);
router.get("/my", authGuard, getMyParcels);

module.exports = router;
