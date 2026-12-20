import orders from "./adminOrders.js";
import { adjustment, inventoryQuery } from "../validators/inventory.js";
import { inventory, adjust } from "../services/inventory.js";
import { validate } from "../middleware/validate.js";
import { requireJsonWrite } from "../middleware/requireJsonWrite.js";
import products from "./adminProducts.js";
import { dashboard } from "../services/dashboard.js";
import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

router.get("/access", (req, res) => {
  res.json({ success: true, data: { role: res.locals.user.role } });
});

router.get("/dashboard", async (req, res) => {
  res.json({ success: true, data: await dashboard() });
});

router.use("/products", products);
router.use("/orders", orders);

router.get("/inventory", validate(inventoryQuery), async (req, res) => {
  res.json({ success: true, data: await inventory(res.locals.validated.query) });
});

router.patch("/inventory/:variantId", requireJsonWrite, validate(adjustment), async (req, res) => {
  const { params, body } = res.locals.validated;
  res.json({ success: true, data: await adjust(params.variantId, body) });
});

export default router;




