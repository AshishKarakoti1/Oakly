import { z } from "zod";
import { variantLookup } from "./variant.validator.js";

const publicId = variantLookup.shape.params.shape.variantId;
const base = z.strictObject({ productId: publicId, revision: z.int().nonnegative() });
const params = variantLookup.shape.params;

export const selectionSchema = z.object({ params, body: base });
export const cartSchema = z.object({
  params,
  body: base.extend({ quantity: z.int().positive() }),
});

const pair = z.strictObject({ productId: publicId, variantId: publicId });
export const mergeSchema = z.object({
  body: z.strictObject({
    // The timestamp is part of the stable ID, including across retries.
    migrationId: z.string().regex(/^\d{13}:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/),
    accountId: z.string().regex(/^[a-f0-9]{24}$/),
    revision: z.int().nonnegative(),
    cart: z.array(pair.extend({ quantity: z.int().positive() })).max(200),
    wishlist: z.array(pair).max(200),
  }).refine(({ cart, wishlist }) => cart.length + wishlist.length > 0, "Guest selection is empty."),
});
