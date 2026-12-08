// Customer model: every account (customer, agent or admin) is stored in the
// "customers" collection in MongoDB.
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true, // two users cannot register with the same email
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    // We never save the real password, only the bcrypt hash of it
    password: {
      type: String,
      required: true,
    },
    // "customer" for everyone who registers. "agent" and "admin" are only created by the seed script.
    role: {
      type: String,
      enum: ["customer", "agent", "admin"],
      default: "customer",
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    collection: "customers", // exact collection name required by the exam
  }
);

module.exports = mongoose.model("Customer", customerSchema);
