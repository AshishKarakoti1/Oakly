import { authConfig } from "../config/env.js";
import { restoreCustomer } from "../services/auth.service.js";
import AppError from "../utils/AppError.js";
import { verifySession } from "../utils/sessionToken.js";

export async function requireAuth(req, res, next) {
  res.set("Cache-Control", "no-store");
  const identity = verifySession(req.cookies[authConfig.cookieName]);
  const user = identity && await restoreCustomer(identity);
  if (!user) {
    throw new AppError(401, "UNAUTHENTICATED", "Please sign in.");
  }
  res.locals.user = user;
  next();
}
