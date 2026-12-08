// Connects our app to MongoDB using Mongoose.
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error("Check that MongoDB is running and MONGO_URI in .env is correct.");
  }
};

module.exports = connectDB;
