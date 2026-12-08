// Hub model: a SwiftParcel branch/warehouse where parcels are handled.
// Stored in the "hubs" collection.
const mongoose = require("mongoose");

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Hub name is required"],
      unique: true, // two hubs cannot have the same name
      trim: true,
    },
    city: {
      type: String,
      required: [true, "Hub city is required"],
      trim: true,
    },
    // Indian pincode: exactly 6 digits, e.g. "380009"
    pincode: {
      type: String,
      required: [true, "Hub pincode is required"],
      trim: true,
      match: [/^[0-9]{6}$/, "Pincode must be exactly 6 digits"],
    },
    // Operational status: true = open and working, false = closed
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    collection: "hubs",
  }
);

module.exports = mongoose.model("Hub", hubSchema);
