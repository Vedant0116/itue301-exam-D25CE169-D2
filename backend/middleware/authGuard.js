// authGuard: checks the JWT sent by the frontend before allowing access to a route.
// If the token is valid, the logged-in user is saved in req.user.
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

const authGuard = async (req, res, next) => {
  // The frontend sends the token as:  Authorization: Bearer <token>
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not logged in. Please log in first." });
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    // Throws an error if the token is fake or has expired (after 1 hour)
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Session expired or invalid. Please log in again." });
  }

  try {
    // Find the user and attach it to the request (without the password)
    const user = await Customer.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Account no longer exists" });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error); // database problem: let the error handler deal with it
  }
};

module.exports = authGuard;
