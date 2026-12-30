const mongoose = require("mongoose");
const config = require("./config.js");

async function connectDB() {
  if (!config.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(config.MONGODB_URI);
  console.log("MongoDB connected successfully");
}

async function disconnectDB() {
  await mongoose.connection.close();
  console.log("MongoDB connection closed");
}

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
