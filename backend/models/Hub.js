// Hub model: a SwiftParcel branch/warehouse where parcels are handled.
const mongoose = require("mongoose");

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Hub name is required"],
      unique: true, // two hubs cannot have the same name
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Hub address is required"],
      trim: true,
    },
    // Operational status: true = open and working, false = closed
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Hub", hubSchema);
