import assert from "node:assert/strict";
import { fetchListing, fetchProduct, fetchRelatedProducts } from "../src/services/api/catalogue.js";
import { resolveVariant, getConfiguration } from "../src/services/products.js";
import { isCanceled } from "../src/services/api/client.js";

const { data: products } = await fetchListing("");
let count = 0;
for (const card of products) {
  const [product, related] = await Promise.all([
    fetchProduct(card.slug), fetchRelatedProducts(card.slug),
  ]);
  assert.equal(product.id, card.id);
  assert.equal(product.variants.length, card.variants.length);
  for (const expected of card.variants) {
    const variant = resolveVariant(product, expected.id);
    assert.equal(variant.id, expected.id);
    const config = getConfiguration(product, variant);
    assert.equal(config.price, expected.price);
    assert.equal(variant.stock, expected.stock);
    assert.deepEqual(config.dimensions, expected.dimensions ?? product.dimensions);
    assert.equal(config.gallery.length, product.gallery.length);
    count++;
  }
  const fallback = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  assert.equal(resolveVariant(product, "missing-variant").id, fallback.id);
  assert.ok(related.length <= 4 && related.every((p) => p.id !== card.id));
  assert.equal(new Set(related.map((p) => p.id)).size, related.length);
}
assert.equal(products.length, 36);
assert.equal(count, 105);
console.log("Verified 36 product pages and 105 variant configurations.");
console.log("Verified galleries, dimensions, price, stock, fallback selection and related products.");
await assert.rejects(fetchProduct("oakly-missing-product"), { code: "PRODUCT_NOT_FOUND" });
const controller = new AbortController();
const pending = fetchProduct("forma-sofa", controller.signal);
controller.abort();
await assert.rejects(pending, isCanceled);
console.log("Verified missing products and request cancellation.");
