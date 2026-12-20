import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { requireJsonWrite } from "../middleware/requireJsonWrite.js";
import { validate } from "../middleware/validate.js";
import { getOrder, listOrders } from "../services/orderHistory.service.js";
import { orderDetailsSchema, orderListSchema, placeOrderSchema } from "../validators/order.validator.js";
import { placeOrder } from "../services/order.service.js";

const router = Router();
const customer = [requireAuth, requireRole("customer")];

router.get("/", ...customer, validate(orderListSchema), async (req, res) => {
  const { user, validated } = res.locals;
  const { data, meta } = await listOrders(user.id, validated.query);
  res.json({ success: true, data, meta });
});

router.get("/:orderId", ...customer, validate(orderDetailsSchema), async (req, res) => {
  const { user, validated } = res.locals;
  const data = await getOrder(user.id, validated.params.orderId);
  res.json({ success: true, data });
});

router.post("/", requireJsonWrite, ...customer,
  validate(placeOrderSchema), async (req, res) => {
    const data = await placeOrder(res.locals.user, res.locals.validated.body);
    res.status(data.replayed ? 200 : 201).json({ success: true, data });
  });

export default router;
