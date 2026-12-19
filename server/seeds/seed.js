import mongoose from "mongoose";
import { isDeepStrictEqual } from "node:util";
import Product from "../src/models/Product.js";
import Category from "../src/models/Category.js";
import { buildCatalogue, insertOperation } from "./catalogue.js";

// Verification must never create collections or indexes implicitly.
mongoose.set("autoIndex", false);
mongoose.set("autoCreate", false);

async function verify(Model, docs, key) {
  const indexes = await Model.collection.listIndexes().toArray();
  for (const [fields, options] of Model.schema.indexes()) {
    const found = indexes.some((index) =>
      isDeepStrictEqual(Object.entries(index.key), Object.entries(fields)) &&
      Boolean(index.unique) === Boolean(options.unique)
    );
    if (!found) throw new Error("Missing index: " + JSON.stringify(fields));
  }

  const rows = await Model.find({ [key]: { $in: docs.map((d) => d[key]) } }).lean();
  const byKey = new Map(rows.map((row) => [row[key], row]));
  let stockChanges = 0;
  let priceChanges = 0;
  for (const doc of docs) {
    const row = byKey.get(doc[key]);
    if (!row) throw new Error("Missing record: " + doc[key]);
    await new Model(row).validate();
    const expected = doc.toObject();
    delete expected._id;
    delete row._id;
    delete row.__v;
    delete row.updatedAt;
    if (Model === Category) delete row.createdAt;
    if (Model === Product) {
      for (const variant of expected.variants) {
        const live = row.variants.find((v) => v.id === variant.id);
        if (!live) throw new Error("Missing variant: " + variant.id);
        if (live.stock !== variant.stock) stockChanges++;
        if (live.price !== variant.price) priceChanges++;
        // Compare the remaining fields without treating valid live changes as corruption.
        variant.stock = live.stock;
        variant.price = live.price;
      }
    }
    if (!isDeepStrictEqual(row, expected)) {
      throw new Error("Stored fields differ from seed for " + doc[key] + ". Review manually.");
    }
  }
  console.log(Model.modelName + ": " + rows.length + " seed records and indexes verified.");
  if (Model === Product) {
    console.log("Differences from seed: stock=" + stockChanges + ", price=" + priceChanges);
  }
}

async function main() {
  const mode = process.argv[2];
  if (!["check", "insert", "verify"].includes(mode)) throw new Error("Unknown seed mode.");
  const { groups, items } = await buildCatalogue();
  console.log("Validated 7 categories, 25 subcategories, 36 products, 105 variants.");
  if (mode === "check") return;

  const { connectDB, disconnectDB } = await import("../src/config/db.js");
  const { env } = await import("../src/config/env.js");
  if (mode === "insert" && env.NODE_ENV === "production") {
    throw new Error("Development seed disabled in production.");
  }
  try {
    await connectDB();
    const batches = [[Category, groups, "slug"], [Product, items, "id"]];
    if (mode === "insert") {
      for (const [Model] of batches) await Model.createIndexes();
      const now = new Date();
      for (const [Model, docs, key] of batches) {
        const ops = docs.map((doc) => insertOperation(doc, key, now));
        // Native bulkWrite avoids Mongoose touching updatedAt on existing records.
        const result = await Model.collection.bulkWrite(ops, { ordered: true });
        console.log(Model.modelName + " inserted: " + result.upsertedCount);
      }
    }
    for (const batch of batches) await verify(...batch);
  } finally {
    await disconnectDB();
  }
}

main().catch((error) => {
  const reason = error.constructor === Error && !/mongodb|password|@/i.test(error.message)
    ? error.message : [error.name, error.code].filter(Boolean).join(" ");
  console.error("Catalogue command failed:", reason);
  process.exitCode = 1;
});
