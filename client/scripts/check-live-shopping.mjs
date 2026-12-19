import assert from "node:assert/strict";
import { fetchListing } from "../src/services/api/catalogue.js";
import { resolveSelections, checkResolution } from "../src/services/api/shopping.js";
import { getCartSummary } from "../src/reducers/cartReducer.js";
import { reconcileStock, selectionKey } from "../src/services/guestSelections.js";

const { data } = await fetchListing("");
const items = data.flatMap((product) => product.variants.map((variant) => ({
  productId: product.id, variantId: variant.id, quantity: 1,
})));
const variants = data.flatMap((p) => p.variants);
assert.equal(items.length, 105);
const rows = await resolveSelections(items);
for (const [i, row] of rows.entries()) {
  assert.equal(row.price, variants[i].price);
  assert.equal(row.variant.stock, variants[i].stock);
}
const byId = new Map(rows.map((row) => [selectionKey(row), row]));
const summary = getCartSummary(reconcileStock(items, rows), (item) => byId.get(selectionKey(item)));
assert.equal(summary.itemCount, items.length);
assert.equal(summary.subtotal, variants.reduce((sum, v) => sum + (v.stock ? v.price : 0), 0));
console.log("Verified 105 live configurations and subtotal.");

const missing = { ...items[0], variantId: "missing-oakly-selection" };
const mixed = await resolveSelections([items[0], missing, items[0]]);
assert.equal(mixed[1].status, "unavailable");
assert.deepEqual(mixed[0], mixed[2]);
assert.throws(() => checkResolution(items, rows.slice(1)), { code: "INCOMPLETE_RESOLUTION" });
assert.deepEqual(await resolveSelections([]), []);
const large = await resolveSelections([...items, ...items]);
assert.deepEqual(large, [...rows, ...rows]);
console.log("Verified missing, duplicate, partial, empty and multi-batch selections.");
