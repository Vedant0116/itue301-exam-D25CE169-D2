// Parcel model: how a booked parcel is stored in MongoDB.
const mongoose = require("mongoose");
const { PARCEL_STATUSES } = require("../utils/parcelHelpers");

// Sender and receiver have the same fields, so we define them once
const personSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
  },
  { _id: false } // no separate id needed for sender/receiver
);

const parcelSchema = new mongoose.Schema(
  {
    // The customer who booked this parcel (links to the Customer model)
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    sender: { type: personSchema, required: true },
    receiver: { type: personSchema, required: true },
    // City the parcel is going to (used in the booking notification)
    destinationCity: { type: String, required: true, trim: true },
    weight: {
      type: Number,
      required: true,
      min: 0.1, // in kg
    },
    deliveryType: {
      type: String,
      enum: ["standard", "express"],
      default: "standard",
    },
    // Calculated on the backend, never taken from the user
    charge: {
      type: Number,
      required: true,
    },
    trackingId: {
      type: String,
      required: true,
      unique: true, // no two parcels can have the same tracking ID
    },
    status: {
      type: String,
      enum: PARCEL_STATUSES, // Booked, In Transit, Out for Delivery, Delivered, Cancelled
      default: "Booked",
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Compound index: makes "my parcels, newest first" fast
// (find by customerId, sort by createdAt descending)
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model("Parcel", parcelSchema);
