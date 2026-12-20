import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import User from "../src/models/User.js";
import { promoteAdmin } from "../src/services/promoteAdmin.js";

const [input, flag, id, ...extra] = process.argv.slice(2);
const email = input?.trim().toLowerCase();
const preview = flag === undefined;

async function run() {
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || extra.length ||
      (!preview && (flag !== "--confirm" || !/^[a-f0-9]{24}$/.test(id)))) {
    console.error("Usage: node --env-file=.env scripts/promote-admin.mjs email [--confirm userId]");
    process.exitCode = 1;
    return;
  }
  await mongoose.connect(env.MONGODB_URI, {
    dbName: "oakly", autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 10000,
  });
  const user = await User.findOne({ email }).select("email role").lean();
  if (!user || (!preview && String(user._id) !== id)) {
    console.error("Account missing or confirmation mismatch. No changes made.");
    process.exitCode = 1;
    return;
  }
  console.log(env.NODE_ENV, "oakly", user.email, user.role, String(user._id));
  if (user.role === "admin") return console.log("Already an admin. No changes made.");
  if (preview) return console.log("Preview only. Verify account ownership before adding --confirm and the ID.");
  if (await promoteAdmin(email, id)) {
    console.log("Promoted. Existing sessions revoked. Sign in again.");
  } else {
    console.error("Account changed. Preview again.");
    process.exitCode = 1;
  }
}

try {
  await run();
} catch {
  console.error("Could not verify completion. Check database connectivity and transaction support, then preview again.");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
