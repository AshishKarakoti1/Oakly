import { products } from "./data/products.js";
import { productDetails } from "./data/productDetails.js";
import { categories } from "./data/categories.js";
import Product from "../src/models/Product.js";
import Category from "../src/models/Category.js";

function unique(values, label) {
  if (values.some((v) => !v) || new Set(values).size !== values.length) {
    throw new Error("Missing or duplicate " + label);
  }
}

export async function buildCatalogue() {
  const groups = categories.map((item, displayOrder) => new Category({ ...item, displayOrder }));
  const items = products.map(({ price, ...item }, featuredOrder) => new Product({
    ...item,
    ...productDetails[item.id],
    featuredOrder,
    variants: item.variants.map((v) => ({ ...v, price: v.price ?? price })),
  }));

  for (const doc of [...groups, ...items]) await doc.validate();

  const subcategories = groups.flatMap((g) => g.subcategories.map((s) => [s.slug, g.slug]));
  const parents = new Map(subcategories);
  const variants = items.flatMap((p) => p.variants);
  unique([...groups.map((g) => g.slug), ...subcategories.map(([slug]) => slug)], "category slug");
  unique(items.map((p) => p.id), "product ID");
  unique(items.map((p) => p.slug), "product slug");
  unique(variants.map((v) => v.id), "variant ID");

  for (const p of items) {
    if (parents.get(p.subcategory) !== p.category || !p.createdAt) {
      throw new Error("Invalid category relationship or missing creation date for " + p.id);
    }
  }
  // Guard the original migration against accidentally incomplete fixture files.
  if (groups.length !== 7 || parents.size !== 25 || items.length !== 36 ||
      variants.length !== 105 || Object.keys(productDetails).length !== items.length) {
    throw new Error("Source counts differ from the approved Phase 07 catalogue.");
  }
  return { groups, items };
}

// The database generates _id. All other fields are written only on insertion.
export function insertOperation(doc, key, now) {
  const data = doc.toObject();
  delete data._id;
  data.createdAt ??= now;
  data.updatedAt = now;
  data.__v = 0;
  return {
    updateOne: {
      filter: { [key]: data[key] },
      update: { $setOnInsert: data },
      upsert: true,
    },
  };
}
