import { Schema } from "mongoose";
import { embedded, integer, slug, text } from "./fields.js";

const measurement = { type: Number, required: true, validate: (n) => Number.isFinite(n) && n > 0 };
export const dimensionsSchema = new Schema({
  width: measurement,
  depth: measurement,
  height: measurement,
}, embedded);

const overrideSchema = new Schema({
  id: slug,
  src: { type: String, default: null },
}, embedded);

const variantSchema = new Schema({
  id: { ...slug, immutable: true },
  name: text,
  color: { ...text, match: /^#[0-9a-f]{6}$/i },
  colorFamily: slug,
  price: { ...integer, min: 1 },
  stock: integer,
  image: { type: String, default: null },
  size: { type: String, trim: true },
  capacity: { ...integer, min: 1, required: false },
  upholstery: { type: String, trim: true },
  dimensions: dimensionsSchema,
  gallery: { type: [overrideSchema], default: undefined },
}, embedded);

export default variantSchema;
