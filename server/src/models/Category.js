import { Schema, model } from "mongoose";
import { documentOptions, embedded, integer, list, slug, text } from "./fields.js";

const subcategorySchema = new Schema({ slug, name: text }, embedded);

const categorySchema = new Schema({
  slug: { ...slug, unique: true, immutable: true },
  name: text,
  title: text,
  description: text,
  displayOrder: integer,
  subcategories: list(subcategorySchema, "slug"),
}, documentOptions);

// A subcategory slug identifies a single parent in /shop/:category.
categorySchema.index({ "subcategories.slug": 1 }, { unique: true });

export default model("Category", categorySchema);
