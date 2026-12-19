import assert from "node:assert/strict";
import { categories } from "../seeds/data/categories.js";
import { products } from "../seeds/data/products.js";

const base = "http://127.0.0.1:" + (process.env.PORT || 5000) + "/api/v1";
async function get(path, status = 200) {
  const res = await fetch(base + path, { signal: AbortSignal.timeout(15000) });
  assert.equal(res.status, status, path + " returned " + res.status);
  const body = await res.json();
  assert.equal(body.success, status === 200);
  return body;
}

const { data } = await get("/categories");
assert.deepEqual(data, categories);
console.log("Verified categories, subcategories and display order.");

let count = 0;
for (const source of products) {
  const { data: item } = await get("/products/" + source.slug);
  assert.equal(item.id, source.id);
  assert.equal(item.slug, source.slug);
  assert.equal(item.category, source.category);
  assert.equal(item.subcategory, source.subcategory);
  assert.ok(item.details && item.gallery.length && item.specifications.length);
  assert.deepEqual(item.variants.map((v) => v.id), source.variants.map((v) => v.id));
  for (const key of ["_id", "__v", "isActive", "featuredOrder"]) assert.ok(!(key in item));
  for (const v of item.variants) {
    assert.ok(Number.isSafeInteger(v.stock) && v.stock >= 0);
    assert.ok(Number.isSafeInteger(v.price) && v.price > 0);
    count++;
  }
  const prices = item.variants.map((v) => v.price);
  assert.equal(item.startingPrice, Math.min(...prices));
  assert.equal(item.hasPriceRange, new Set(prices).size > 1);
}
console.log("Verified " + products.length + " products and " + count + " variants.");
assert.equal((await get("/products/invalid_slug", 400)).error.code, "VALIDATION_ERROR");
assert.equal((await get("/products/oakly-missing-test-product", 404)).error.code, "PRODUCT_NOT_FOUND");
console.log("Verified 400 and 404 responses.");
