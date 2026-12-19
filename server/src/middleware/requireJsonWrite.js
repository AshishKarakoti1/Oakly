import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";

export function requireJsonWrite(req, res, next) {
  const origin = req.get("Origin");
  if ((origin !== undefined && origin !== env.CLIENT_ORIGIN) || req.get("X-Oakly-Request") !== "1") {
    return next(new AppError(403, "REQUEST_REJECTED", "Request rejected."));
  }
  if (!req.is("application/json")) {
    return next(new AppError(415, "JSON_REQUIRED", "Send an application/json body."));
  }
  next();
}
