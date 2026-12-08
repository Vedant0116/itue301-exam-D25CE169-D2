// Routes for hubs: /api/v1/hubs/...
const express = require("express");
const { getHubs, updateHub } = require("../controllers/hubController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

// Anyone can see the list of hubs
router.get("/", getHubs);

// Only a logged-in agent can update a hub (as the exam asks)
router.patch("/:id", authGuard, authorize("agent"), updateHub);

module.exports = router;
