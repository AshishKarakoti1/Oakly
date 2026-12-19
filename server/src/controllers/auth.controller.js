import { authConfig } from "../config/env.js";
import { cookieOptions, verifySession } from "../utils/sessionToken.js";
import { registerCustomer, loginCustomer, revokeSession } from "../services/auth.service.js";

export async function register(req, res) {
  await registerCustomer(res.locals.validated.body);
  res.json({
    success: true,
    data: { message: "If this email was available, your account has been created. Please sign in." },
  });
}

export async function login(req, res) {
  const { token, user } = await loginCustomer(res.locals.validated.body);
  res.cookie(authConfig.cookieName, token, {
    ...cookieOptions,
    maxAge: authConfig.sessionSeconds * 1000,
  });
  res.json({ success: true, data: { user } });
}

export function me(req, res) {
  res.json({ success: true, data: { user: res.locals.user } });
}

export async function logout(req, res) {
  const identity = verifySession(req.cookies[authConfig.cookieName]);
  // Keep the cookie on database failure so the customer can retry revocation.
  if (identity) await revokeSession(identity);
  res.clearCookie(authConfig.cookieName, cookieOptions);
  res.json({ success: true, data: { message: "Signed out." } });
}
