import { z } from "zod";
import { productBySlug } from "./product.validator.js";

const id = productBySlug.shape.params.shape.slug;
export const inventoryQuery = z.object({ query: z.strictObject({
  q: z.string().trim().max(100).default(""),
  status: z.enum(["all","out","low","available"]).default("all"),
  page: z.string().regex(/^[1-9]\d{0,4}$/).transform(Number).default(1),
}) });

export const adjustment = z.object({
  params: z.object({ variantId: id }),
  body: z.strictObject({
    expectedStock: z.int().nonnegative(),
    delta: z.int().min(-1000000).max(1000000).refine(n => n !== 0, "Enter a non-zero adjustment."),
  }).refine(({ expectedStock, delta }) => expectedStock + delta >= 0 &&
    Number.isSafeInteger(expectedStock + delta), "Invalid resulting quantity."),
});
