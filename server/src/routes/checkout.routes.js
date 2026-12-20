import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { requireJsonWrite } from "../middleware/requireJsonWrite.js";
import { validate } from "../middleware/validate.js";
import { previewSchema } from "../validators/order.validator.js";
import { previewCheckout } from "../services/checkout.service.js";

const router = Router();

router.post("/preview", requireJsonWrite, requireAuth, requireRole("customer"),
  validate(previewSchema), async (req, res) => {
    const { user, validated } = res.locals;
    const data = await previewCheckout(user.id, validated.body.revision);
    res.json({ success: true, data });
  });

export default router;
