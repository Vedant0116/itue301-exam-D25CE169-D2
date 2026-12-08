// Seed script: fills the database with sample hubs, one admin and one agent.
// The admin and agent are saved in the "customers" collection with their own role.
// Run it with:  npm run seed
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");

dotenv.config();

const hubs = [
  { name: "Ahmedabad Central Hub", address: "Ashram Road, Ahmedabad, Gujarat", isOperational: true },
  { name: "Anand Hub", address: "Station Road, Anand, Gujarat", isOperational: true },
  { name: "Surat Hub", address: "Ring Road, Surat, Gujarat", isOperational: true },
  { name: "Vadodara Hub", address: "Alkapuri, Vadodara, Gujarat", isOperational: false }, // closed hub
];

// Admin account
const admin = {
  name: "SwiftParcel Admin",
  email: "admin@swiftparcel.com",
  phone: "9999999999",
  password: "admin123",
};

// Agent account used to update parcel status and hubs (PATCH /parcels/:id/status, PATCH /hubs/:id)
const agent = {
  name: "SwiftParcel Agent",
  email: "agent@swiftparcel.com",
  phone: "8888888888",
  password: "agent123",
};

// Creates a user with the given role, only if that email is not already used
const createUserIfMissing = async (userData, role) => {
  const existing = await Customer.findOne({ email: userData.email });
  if (existing) {
    console.log(`${role} already exists: ${userData.email}`);
    return;
  }
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  await Customer.create({ ...userData, password: hashedPassword, role });
  console.log(`${role} created: ${userData.email} / ${userData.password}`);
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // 1. Replace all hubs with the sample hubs
    await Hub.deleteMany({});
    await Hub.insertMany(hubs);
    console.log(`${hubs.length} hubs added`);

    // 2. Create the admin and agent users (skipped if they already exist)
    await createUserIfMissing(admin, "admin");
    await createUserIfMissing(agent, "agent");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seed();
