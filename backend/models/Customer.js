// Customer model: every account (customer, agent or admin) is stored in the
// "customers" collection in MongoDB.
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // two accounts cannot use the same email
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },
    // We never save the real password, only the bcrypt hash of it
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^[0-9]{10}$/, "Phone number must be exactly 10 digits"],
    },
    // "customer" for everyone who registers. "agent" and "admin" are only created by the seed script.
    role: {
      type: String,
      enum: {
        values: ["customer", "agent", "admin"],
        message: "Role must be customer, agent or admin",
      },
      default: "customer",
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    collection: "customers", // exact collection name required by the exam
  }
);

module.exports = mongoose.model("Customer", customerSchema);
