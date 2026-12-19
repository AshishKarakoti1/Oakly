import { z } from "zod";

const id = z.string().max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid public ID.");

export const variantLookup = z.object({
  params: z.object({ variantId: id }),
});

export const batchLookup = z.object({
  body: z.strictObject({
    items: z.array(z.strictObject({ productId: id, variantId: id })).min(1).max(200),
  }),
});
