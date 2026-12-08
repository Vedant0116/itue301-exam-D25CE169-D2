// Routes for parcels: /api/v1/parcels/...
const express = require("express");
const { createParcel, getMyParcels } = require("../controllers/parcelController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Both routes need a logged-in customer (valid JWT)
router.post("/", protect, createParcel);
router.get("/my", protect, getMyParcels);

module.exports = router;
