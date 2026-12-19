import { test } from "node:test";
import assert from "node:assert/strict";
import { cartReducer, getCartSummary } from "../src/reducers/cartReducer.js";
import { selectionKey } from "../src/services/guestSelections.js";

const one = { productId: "prd-001", variantId: "oak", quantity: 5 };
const two = { ...one, variantId: "grey", quantity: 2 };
const items = [one, two];
function result(item, stock) {
  return {
    productId: item.productId, variantId: item.variantId,
    variant: { id: item.variantId, stock }, price: 100,
    status: stock ? "available" : "sold_out",
  };
}
function apply(rows) {
  const data = new Map(rows.map((row) => [selectionKey(row), row]));
  return cartReducer(items, { type: "reconcile", data });
}

test("partial or stale replies leave the original entries intact", () => {
  assert.equal(apply([result(one, 1)]), items);
  assert.equal(apply([result(one, 1), result({ ...two, productId: "prd-002" }, 1)]), items);
});

test("only confirmed inventory caps quantities and keeps a sold-out line", () => {
  const rows = [result(one, 3), result(two, 0)];
  const next = apply(rows);
  assert.deepEqual(next.map((i) => i.quantity), [3, 1]);
  const summary = getCartSummary(next, (item) => rows.find((r) => r.variantId === item.variantId));
  assert.equal(summary.itemCount, 4);
  assert.equal(summary.subtotal, 300);
  assert.equal(summary.lines[1].available, false);
  assert.equal(one.quantity, 5);
});

test("missing selections are retained and excluded only after confirmation", () => {
  const unavailable = { productId: two.productId, variantId: two.variantId, status: "unavailable" };
  const match = result(one, 10);
  assert.equal(apply([match, unavailable]), items);
  const summary = getCartSummary(items, (item) => item === one ? match : unavailable);
  assert.equal(summary.subtotal, 500);
  assert.equal(summary.lines.length, 2);
  assert.equal(summary.lines[1].status, "unavailable");
  assert.equal(getCartSummary(items, () => undefined).subtotal, null);
});
