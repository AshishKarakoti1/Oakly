import assert from "node:assert/strict";

const base = "http://127.0.0.1:" + (process.env.PORT || 5000) + "/api/v1";
async function request(path, items, status = 200) {
  const options = items ? {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }),
  } : {};
  const res = await fetch(base + path, { ...options, signal: AbortSignal.timeout(15000) });
  assert.equal(res.status, status, path + " returned " + res.status);
  const body = await res.json();
  assert.equal(body.success, status === 200);
  return body.data ?? body.error;
}

const products = await request("/products?limit=48");
assert.equal(products.length, 36);
for (const source of products) {
  const rank = (p) => {
    if (p.category !== source.category) return p.rooms.some((r) => source.rooms.includes(r)) ? 2 : 3;
    return p.subcategory === source.subcategory ? 0 : 1;
  };
  const score = (p) => rank(p) + (p.variants.some((v) => v.stock > 0) ? 0 : 3);
  const expected = products.filter((p) => p.id !== source.id && rank(p) < 3)
    .sort((a, b) => score(a) - score(b)).slice(0, 4);
  const related = await request("/products/" + source.slug + "/related");
  assert.deepEqual(related.map((p) => p.id), expected.map((p) => p.id), source.slug);
}
console.log("Verified related product order for 36 products.");

const entries = products.flatMap((p) => p.variants.map((v) => ({
  pair: { productId: p.id, variantId: v.id }, variant: v,
})));
assert.equal(entries.length, 105);
const first = entries[0].pair;
const mismatch = { ...first, productId: products[1].id };
const missing = { ...first, variantId: "missing-oakly-variant" };
const items = [...entries.map((e) => e.pair), mismatch, missing, first];
const rows = await request("/variants/resolve", items);
assert.equal(rows.length, items.length);
for (const [i, { pair, variant }] of entries.entries()) {
  const row = rows[i];
  assert.equal(row.product.id, pair.productId);
  assert.equal(row.variant.id, pair.variantId);
  assert.equal(row.price, variant.price);
  assert.equal(row.variant.stock, variant.stock);
  assert.equal(row.status, variant.stock > 0 ? "available" : "sold_out");
}
assert.deepEqual(rows.at(-3), { ...mismatch, status: "unavailable" });
assert.deepEqual(rows.at(-2), { ...missing, status: "unavailable" });
assert.deepEqual(rows.at(-1), rows[0]);
assert.deepEqual(await request("/variants/" + first.variantId), rows[0]);
console.log("Verified 105 variants, prices, stock, order, duplicates and mismatched IDs.");
assert.equal((await request("/variants/" + missing.variantId, null, 404)).code, "VARIANT_NOT_FOUND");
assert.equal((await request("/products/missing-oakly-product/related", null, 404)).code, "PRODUCT_NOT_FOUND");
assert.equal((await request("/variants/resolve", [], 400)).code, "VALIDATION_ERROR");
console.log("Verified 400 and 404 responses.");
