import { Schema, model } from "mongoose";
import variantSchema, { dimensionsSchema } from "./variantSchema.js";
import { documentOptions, embedded, integer, list, slug, text } from "./fields.js";

const viewSchema = new Schema({
  id: slug,
  label: text,
  src: { type: String, default: null },
  publicId: { type: String, trim: true },
}, embedded);

const specificationSchema = new Schema({ label: text, value: text }, embedded);

const deliverySchema = new Schema({
  minDays: integer,
  maxDays: {
    ...integer,
    validate: [integer.validate, {
      validator(value) { return value >= this.minDays; },
      message: "Maximum delivery days must be at least the minimum.",
    }],
  },
}, embedded);

const productSchema = new Schema({
  id: { ...slug, unique: true, immutable: true },
  slug: { ...slug, unique: true, immutable: true },
  name: text,
  category: slug,
  subcategory: slug,
  description: text,
  details: text,
  materials: list(text),
  rooms: list(text),
  materialDetails: list(text),
  careInstructions: list(text),
  assembly: text,
  delivery: { type: deliverySchema, required: true },
  dimensions: { type: dimensionsSchema, required: true },
  specifications: list(specificationSchema, "label"),
  // Undefined means a pre-upgrade record. Null means deliberately removed.
  image: new Schema({
    url: text, publicId: text, alt: text,
  }, embedded),
  gallery: { type: [viewSchema], default: undefined },
  variants: list(variantSchema, "id"),
  isBestseller: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  featuredOrder: integer,
}, documentOptions);

// The unique index checks across documents. list() checks inside one document.
productSchema.index({ "variants.id": 1 }, { unique: true });
productSchema.index({ category: 1, subcategory: 1 });

export default model("Product", productSchema);
