import mongoose from "mongoose";
import User from "../models/User.js";
import Session from "../models/Session.js";

// CLI only. The operator must confirm the exact account inspected earlier.
export async function promoteAdmin(email, id) {
  if (!/^[a-f0-9]{24}$/.test(id) || typeof email !== "string") {
    throw new Error("Invalid account details.");
  }
  return mongoose.connection.transaction(async (session) => {
    const result = await User.updateOne(
      { _id: id, email, role: "customer" },
      { $set: { role: "admin" } },
      { session, runValidators: true }
    );
    if (result.modifiedCount !== 1) return false;
    await Session.deleteMany({ userId: id }, { session });
    return true;
  });
}
