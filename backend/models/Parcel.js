// Parcel model: how a booked parcel is stored in the "parcels" collection.
const mongoose = require("mongoose");
const { PARCEL_STATUSES, MAX_WEIGHT_KG } = require("../utils/parcelHelpers");

// Sender and receiver contact details (part of the booking form)
const personSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[0-9]{10}$/, "Phone number must be exactly 10 digits"],
    },
    address: { type: String, required: true, trim: true },
  },
  { _id: false } // no separate id needed for sender/receiver
);

const parcelSchema = new mongoose.Schema(
  {
    // Unique ID the customer uses to track the parcel, e.g. "SP1733650000000123"
    trackingId: {
      type: String,
      required: [true, "Tracking ID is required"],
      unique: true, // no two parcels can have the same tracking ID
    },
    // The customer who booked this parcel (links to the Customer model)
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"],
    },
    // The hub the parcel starts from (links to the Hub model)
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hub",
      required: [true, "Origin hub is required"],
    },
    // City the parcel is going to
    destinationCity: {
      type: String,
      required: [true, "Destination city is required"],
      trim: true,
    },
    weightKg: {
      type: Number,
      required: [true, "Weight is required"],
      min: [0.1, "Weight must be at least 0.1 kg"],
      max: [MAX_WEIGHT_KG, `Weight cannot be more than ${MAX_WEIGHT_KG} kg`],
    },
    serviceType: {
      type: String,
      required: [true, "Service type is required"],
      enum: {
        values: ["standard", "express"],
        message: "Service type must be standard or express",
      },
      default: "standard",
    },
    // Calculated on the backend, never taken from the user
    charge: {
      type: Number,
      required: [true, "Charge is required"],
      min: [0, "Charge cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: PARCEL_STATUSES, // Booked, In Transit, Out for Delivery, Delivered, Cancelled
        message: "Invalid parcel status",
      },
      default: "Booked",
    },
    // Extra contact details from the booking form
    sender: { type: personSchema, required: true },
    receiver: { type: personSchema, required: true },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    collection: "parcels",
  }
);

// Compound index: makes "my parcels, newest first" fast
// (find by customerId, sort by createdAt descending)
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model("Parcel", parcelSchema);
