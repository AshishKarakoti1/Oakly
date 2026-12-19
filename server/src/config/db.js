import mongoose from "mongoose";
import { env } from "./env.js";

const connection = mongoose.connection;

connection.on("error", () => console.error("MongoDB connection error."));
connection.on("disconnected", () => console.log("MongoDB disconnected."));
connection.on("connected", () => console.log("MongoDB connected to oakly."));

export async function connectDB() {
  await mongoose.connect(env.MONGODB_URI, {
    dbName: "oakly",
    serverSelectionTimeoutMS: 10000,
  });
}

export async function isDatabaseReady() {
  if (connection.readyState !== 1) return false;

  try {
    await connection.db.command({ ping: 1 }, { timeoutMS: 2500 });
    return true;
  } catch {
    return false;
  }
}

export function disconnectDB() {
  return mongoose.disconnect();
}
