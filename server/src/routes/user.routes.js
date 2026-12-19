import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireJsonWrite } from "../middleware/requireJsonWrite.js";
import { requireRole } from "../middleware/requireRole.js";
import { validate } from "../middleware/validate.js";
import { profileSchema } from "../validators/user.validator.js";
import { updateProfile } from "../controllers/user.controller.js";
import AppError from "../utils/AppError.js";

const router = Router();
const profileLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  keyGenerator: (_req, res) => res.locals.user.id,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler(req, res, next) {
    next(new AppError(429, "PROFILE_LIMIT", "Too many profile changes. Please try again later."));
  },
});

router.patch("/me", requireJsonWrite, requireAuth, requireRole("customer", "admin"),
  profileLimit, validate(profileSchema), updateProfile);

export default router;
