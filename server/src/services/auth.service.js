import { accountOperation, publicUser } from "../utils/account.js";
import Session from "../models/Session.js";
import AppError from "../utils/AppError.js";
import { signSession } from "../utils/sessionToken.js";
import bcrypt from "bcrypt";
import { authConfig } from "../config/env.js";
import User from "../models/User.js";

export async function registerCustomer({ firstName, lastName, email, password }) {
  // Hash before the insert for both new and existing email addresses.
  const passwordHash = await bcrypt.hash(password, authConfig.bcryptRounds);
  try {
    await accountOperation(() => User.create({ firstName, lastName, email, passwordHash, role: "customer" }));
  } catch (error) {
    // A concurrent registration can win the unique index race.
    // Never overwrite that account or disclose whether it exists.
    if (error.code === 11000 && error.keyPattern?.email === 1) return;
    throw error;
  }
}

// A fixed dummy hash gives unknown emails the same bcrypt work as existing accounts.
const dummyHash = "$2b$12$8/22.VacJUd.yBzqJbT5y.zggmoFkbAZV2zlnme/5zASo/s8jdSbO";

export async function loginCustomer({ email, password }) {
  const user = await accountOperation(() => User.findOne({ email }).select("+passwordHash"));
  const matches = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
  if (!user || !matches) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Incorrect email or password.");
  }

  const expiresAt = Math.floor(Date.now() / 1000) + authConfig.sessionSeconds;
  const session = new Session({ userId: user._id, expiresAt: new Date(expiresAt * 1000) });
  const token = signSession(user._id, session._id, expiresAt);
  await accountOperation(() => session.save());

  return { token, user: publicUser(user) };
}

export async function restoreCustomer({ sessionId, userId }) {
  return accountOperation(async () => {
    // TTL deletion may lag behind the actual expiration time.
    const active = await Session.exists({
      _id: sessionId, userId, expiresAt: { $gt: new Date() },
    });
    if (!active) return null;
    const user = await User.findById(userId).select("firstName lastName email role");
    return user ? publicUser(user) : null;
  });
}

export async function revokeSession({ sessionId, userId }) {
  await accountOperation(() => Session.deleteOne({ _id: sessionId, userId }));
}
