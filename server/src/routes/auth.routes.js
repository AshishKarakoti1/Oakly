import { requireAuth } from "../middleware/requireAuth.js";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireJsonWrite } from "../middleware/requireJsonWrite.js";
import { register, login, me, logout } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import AppError from "../utils/AppError.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";

const router = Router();

export const registrationLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler(req, res, next) {
    next(new AppError(429, "REGISTRATION_LIMIT", "Too many attempts. Please try again later."));
  },
});

router.post("/register", requireJsonWrite, registrationLimit, validate(registerSchema), register);

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  // Only client failures count against the sign-in budget.
  requestWasSuccessful: (_req, res) => res.statusCode < 400 || res.statusCode >= 500,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler(req, res, next) {
    next(new AppError(429, "LOGIN_LIMIT", "Too many attempts. Please try again later."));
  },
});

router.post("/login", requireJsonWrite, loginLimit, validate(loginSchema), login);

router.get("/me", requireAuth, me);
router.post("/logout", requireJsonWrite, logout);

export default router;
