// Routes for authentication: /api/v1/auth/...
const express = require("express");
const { registerUser, loginUser, getMe } = require("../controllers/authController");
const authGuard = require("../middleware/authGuard");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", authGuard, getMe); // only works with a valid token

module.exports = router;
