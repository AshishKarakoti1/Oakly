import { z } from "zod";
import { orderDetailsSchema, orderListSchema } from "./order.validator.js";

const status = z.enum(["placed","processing","shipped","delivered","cancelled"]);
export const browseOrders = z.object({
  query: orderListSchema.shape.query.extend({
    q: z.string().trim().max(120).default(""),
    status: status.optional(),
    paymentMethod: z.enum(["cod","simulated"]).optional(),
    paymentStatus: z.enum(["pending","paid","refunded","voided"]).optional(),
  }),
});

export const changeStatus = orderDetailsSchema.extend({
  body: z.strictObject({ expectedStatus: status, status }),
});
