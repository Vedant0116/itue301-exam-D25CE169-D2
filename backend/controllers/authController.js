// Logic for registering and logging in customers.
// All accounts are stored in the "customers" collection (Customer model).
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

// Simple patterns used for validation
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9]{10}$/;

// Creates a JWT that contains the user's id and expires in 1 hour
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "1h" });
};

// The user details we send back (never send the password)
const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

// POST /api/v1/auth/register
const registerUser = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body || {};

    // 1. Validate the input
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "Please fill in name, email, phone and password" });
    }
    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }
    if (!phonePattern.test(phone)) {
      return res.status(400).json({ message: "Phone number must be exactly 10 digits" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // 2. Check that the email is not already registered
    const existingUser = await Customer.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      // 409 Conflict = the email is already taken
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    // 3. Hash the password with bcrypt (10 salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Save the new customer.
    //    role is always "customer": any role sent by the browser is ignored.
    const user = await Customer.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "customer",
    });

    // 5. Send back the user and a token so they are logged in straight away
    res.status(201).json({
      message: "Registration successful",
      token: generateToken(user._id),
      user: userResponse(user),
    });
  } catch (error) {
    next(error); // send the error to errorHandler
  }
};

// POST /api/v1/auth/login
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    // 1. Validate the input
    if (!email || !password) {
      return res.status(400).json({ message: "Please enter email and password" });
    }

    // 2. Find the user by email
    const user = await Customer.findOne({ email: email.toLowerCase() });

    // 3. Compare the typed password with the saved hash.
    //    We give the same message for both cases so nobody can guess which emails exist.
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // 4. Send back the user and a new token
    res.json({
      message: "Login successful",
      token: generateToken(user._id),
      user: userResponse(user),
    });
  } catch (error) {
    next(error); // send the error to errorHandler
  }
};

// GET /api/v1/auth/me (protected) - returns the logged-in user
const getMe = (req, res) => {
  res.json({ user: userResponse(req.user) });
};

module.exports = { registerUser, loginUser, getMe };
