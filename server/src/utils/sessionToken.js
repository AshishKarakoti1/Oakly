import jwt from "jsonwebtoken";
import { authConfig, env } from "../config/env.js";

export const cookieOptions = Object.freeze({
  httpOnly: true,
  secure: authConfig.secureCookie,
  sameSite: "lax",
  path: "/",
});

export function signSession(userId, sessionId, expiresAt) {
  return jwt.sign(
    { sub: userId.toString(), sid: sessionId.toString(), exp: expiresAt },
    Buffer.from(env.JWT_SECRET, "hex"),
    { algorithm: "HS256", issuer: "oakly-api", audience: "oakly-storefront" }
  );
}

export function verifySession(token) {
  if (typeof token !== "string" || !token) return null;
  try {
    const claims = jwt.verify(token, Buffer.from(env.JWT_SECRET, "hex"), {
      algorithms: ["HS256"],
      issuer: "oakly-api",
      audience: "oakly-storefront",
    });
    const validId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
    if (!validId(claims.sub) || !validId(claims.sid) || !Number.isSafeInteger(claims.exp)) {
      return null;
    }
    return { userId: claims.sub, sessionId: claims.sid };
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return null;
    throw error;
  }
}
