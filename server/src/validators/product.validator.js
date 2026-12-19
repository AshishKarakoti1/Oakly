import { z } from "zod";

export const productBySlug = z.object({
  params: z.object({
    slug: z.string().max(120).regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and single hyphens."
    ),
  }),
});

const slug = productBySlug.shape.params.shape.slug;
const repeated = z.union([slug, z.array(slug).max(32)])
  .transform((value) => Array.isArray(value) ? [...new Set(value)] : [value])
  .default([]);
const number = z.string().regex(/^[0-9]+$/).transform(Number).pipe(z.int().nonnegative());

export const productListing = z.object({
  query: z.strictObject({
    category: slug.optional(),
    subcategory: slug.optional(),
    q: z.string().trim().max(120).default(""),
    color: repeated,
    material: repeated,
    minPrice: number.default(0),
    maxPrice: number.default(Number.MAX_SAFE_INTEGER),
    inStock: z.enum(["true", "false"]).transform((v) => v === "true").default(false),
    sort: z.enum(["featured", "newest", "bestsellers", "price-asc", "price-desc"]).default("featured"),
    page: number.pipe(z.int().min(1).max(100000)).default(1),
    limit: number.pipe(z.int().min(1).max(48)).default(12),
  }).refine((q) => q.minPrice <= q.maxPrice, {
    path: ["maxPrice"], message: "Maximum price must be at least the minimum.",
  }),
});
