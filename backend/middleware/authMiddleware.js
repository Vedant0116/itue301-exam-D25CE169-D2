// Checks the JWT sent by the frontend before allowing access to a route.
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  // The frontend sends the token as:  Authorization: Bearer <token>
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not logged in. Please log in first." });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Throws an error if the token is fake or has expired (after 1 hour)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user and attach it to the request (without the password)
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Session expired or invalid. Please log in again." });
  }
};

module.exports = { protect };
