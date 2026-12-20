import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { requireJsonWrite } from "../middleware/requireJsonWrite.js";
import { orderDetailsSchema } from "../validators/order.validator.js";
import { browseOrders, changeStatus } from "../validators/adminOrders.js";
import { adminOrder, listAdminOrders, updateStatus } from "../services/adminOrders.js";

const router = Router();

router.get("/", validate(browseOrders), async (req,res) => {
  res.json({ success:true, data:await listAdminOrders(res.locals.validated.query) });
});
router.get("/:orderId", validate(orderDetailsSchema), async (req,res) => {
  res.json({ success:true, data:await adminOrder(res.locals.validated.params.orderId) });
});
router.patch("/:orderId/status", requireJsonWrite, validate(changeStatus), async (req,res) => {
  const { params, body } = res.locals.validated;
  res.json({ success:true, data:await updateStatus(params.orderId, body) });
});

export default router;
