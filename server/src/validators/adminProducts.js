import { z } from "zod";
import { productBySlug } from "./product.validator.js";

const id = productBySlug.shape.params.shape.slug;
const text = z.string().trim().min(1).max(240);
const notes = z.string().trim().min(1).max(4000);
const count = z.int().min(0).max(1000000);
const list = schema => z.array(schema).min(1).max(50);
const measure = z.number().positive().max(100000);
const dimensions = z.strictObject({ width: measure, depth: measure, height: measure });
const variant = z.strictObject({
  id, name: text, color: z.string().regex(/^#[a-f0-9]{6}$/i), colorFamily: id,
  price: z.int().min(1).max(100000000), size: text.optional(),
  capacity: count.min(1).optional(), upholstery: text.optional(), dimensions: dimensions.optional(),
});
const initial = variant.extend({ stock: count.default(0) });
const fields = z.strictObject({
  name: text, category: id, subcategory: id, description: notes, details: notes,
  materials: list(id), rooms: list(id), materialDetails: list(text), careInstructions: list(notes),
  assembly: notes, dimensions,
  delivery: z.strictObject({ minDays: count, maxDays: count })
    .refine(d => d.minDays <= d.maxDays, "Invalid delivery range."),
  specifications: list(z.strictObject({ label: text, value: text })),
  isBestseller: z.boolean(), featuredOrder: count,
});
const params = z.object({ id });
const version = z.int().nonnegative();
const page = z.string().regex(/^[1-9]\d{0,4}$/).transform(Number);

export const browse = z.object({ query: z.strictObject({
  q: z.string().trim().max(100).default(""), category: id.optional(),
  status: z.enum(["all", "active", "archived"]).default("all"),
  page: page.default(1), limit: page.pipe(z.int().max(48)).default(12),
}) });
export const detail = z.object({ params });
export const create = z.object({ body: fields.extend({
  slug: id, variants: list(initial), isBestseller: z.boolean().default(false),
  featuredOrder: count.default(9999),
}) });
export const edit = z.object({ params, body: fields.partial().extend({
  version, variants: list(variant).optional(), addVariants: list(initial).optional(),
}).refine(body => Object.keys(body).length > 1, "Provide a change.") });
export const visibility = z.object({ params, body: z.strictObject({ version, isActive: z.boolean() }) });
export const savePhoto = z.object({
  params,
  body: z.strictObject({
    version: z.string().regex(/^(0|[1-9]\d*)$/).transform(Number).pipe(version),
  }),
});
export const removeImage = z.object({ params, body: z.strictObject({ version }) });
