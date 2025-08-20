import mongoose from "mongoose";
import "dotenv/config";

let isConnected = false;

async function connectToDatabase() {
  if (isConnected) {
    console.log("MongoDB already connected");
    return;
  }

  try {
    const mongoUri = process.env.MONGO_URI;

    await mongoose.connect(mongoUri);

    isConnected = true;
    console.log("MongoDB connected successfully");

    mongoose.connection.on("disconnected", () => {
      console.log("MongoDB disconnected");
      isConnected = false;
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}

export { connectToDatabase };
