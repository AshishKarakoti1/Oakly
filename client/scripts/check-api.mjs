import assert from "node:assert/strict";
import { fetchCategories, fetchProducts, fetchProduct, fetchRelatedProducts, listingParams } from "../src/services/api/catalogue.js";
import { fetchVariant, resolveSelections, checkResolution } from "../src/services/api/shopping.js";
import { isCanceled } from "../src/services/api/client.js";

const categories = await fetchCategories();
assert.equal(categories.length, 7);
const { data, meta } = await fetchProducts();
assert.equal(meta.total, 36);
assert.equal(data.length, 12);
const options = { filters: { colors: ["grey", "beige"], materials: ["wood", "fabric"],
  minPrice: 0, maxPrice: Infinity, inStock: true, sort: "price-asc" } };
const params = listingParams(options);
assert.deepEqual(params.getAll("color"), options.filters.colors);
assert.deepEqual(params.getAll("material"), options.filters.materials);
assert.equal(params.has("maxPrice"), false);
const filtered = await fetchProducts(options);
assert.ok(filtered.data.length);
assert.equal((await fetchProducts({ filters: { query: "zzznothingmatches" } })).meta.total, 0);
console.log("Verified categories, pagination, repeated filters and empty results.");

const product = await fetchProduct("forma-sofa");
assert.equal(product.id, "prd-001");
const related = await fetchRelatedProducts(product.slug);
assert.ok(related.length && related.length <= 4 && related.every((p) => p.id !== product.id));
const item = { productId: product.id, variantId: product.variants[0].id, quantity: 2 };
const match = await fetchVariant(item.variantId);
assert.equal(match.price, product.variants[0].price);
const missing = { ...item, variantId: "oakly-missing-variant" };
const rows = await resolveSelections([item, missing, item]);
assert.deepEqual(rows[0], match);
assert.equal(rows[1].status, "unavailable");
assert.deepEqual(rows[2], match);
assert.deepEqual(await resolveSelections([]), []);
assert.throws(() => checkResolution([item], []), { code: "INCOMPLETE_RESOLUTION" });
assert.throws(() => checkResolution([item], [rows[1]]), { code: "INCOMPLETE_RESOLUTION" });
console.log("Verified product, recommendations, variant lookup and batch safeguards.");

await assert.rejects(fetchProduct("oakly-missing-product"), { status: 404, code: "PRODUCT_NOT_FOUND" });
await assert.rejects(fetchProducts({ limit: 49 }), { status: 400, code: "VALIDATION_ERROR" });
const controller = new AbortController();
controller.abort();
await assert.rejects(fetchCategories(controller.signal), isCanceled);
console.log("Verified API errors and cancellation.");
