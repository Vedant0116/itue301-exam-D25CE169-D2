// Entry point of the SwiftParcel backend.
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

// Load variables from the .env file into process.env
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors()); // allow the React frontend to call this API
app.use(express.json()); // read JSON data sent in request bodies

// Test route: open http://localhost:5000/ to check the server is running
app.get("/", (req, res) => {
  res.json({ message: "SwiftParcel API is running" });
});

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/parcels", parcelRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
