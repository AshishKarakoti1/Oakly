import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { combineSelections, reconcile, mergeGuest } from "../src/services/merge.service.js";
import { mergeSchema } from "../src/validators/shopping.validator.js";
import ShoppingState from "../src/models/ShoppingState.js";

const accountId = "a".repeat(24);
const pair = { productId: "prd-001", variantId: "forma-sofa-oatmeal" };
const line = { ...pair, quantity: 2 };
const guest = { accountId, migrationId: Date.now() + ":" + randomUUID(), revision: 0,
  cart: [line], wishlist: [pair] };
const empty = { cart: [], wishlist: [], revision: 0 };

test("merge accepts only a nonempty, bounded snapshot of public IDs and quantities", () => {
  const valid = (extra) => mergeSchema.safeParse({ body: { ...guest, ...extra } }).success;
  assert.ok(valid({}));
  for (const data of [{ cart: [], wishlist: [] }, { migrationId: "bad" }, { cart: Array(201).fill(line) },
    { cart: [{ ...line, quantity: 0 }] }, { cart: [{ ...line, price: 1 }] }, { userId: accountId }]) {
    assert.ok(!valid(data));
  }
});

test("merge adds exact pairs, keeps distinct variants and deduplicates saved items", () => {
  const other = { ...line, variantId: "forma-sofa-olive" };
  const result = combineSelections(guest, { cart: [line, other, line], wishlist: [pair, pair] });
  assert.deepEqual(result, { cart: [{ ...line, quantity: 6 }, other], wishlist: [pair] });
  assert.equal(guest.cart[0].quantity, 2);
});

test("conflicting pair ownership and quantity overflow fail without partial changes", () => {
  assert.throws(() => combineSelections(guest, { cart: [], wishlist: [{ ...pair, productId: "other" }] }),
    { code: "INVALID_CONFIGURATION" });
  assert.throws(() => combineSelections(guest, { cart: [{ ...line, quantity: Number.MAX_SAFE_INTEGER }], wishlist: [] }),
    { code: "INVALID_QUANTITY" });
});

test("stock caps preserve sold-out and unavailable lines", () => {
  for (const [status, stock, expected] of [["available", 1, 1], ["sold_out", 0, 1], ["unavailable", null, 2]]) {
    const result = reconcile([line], [{ ...pair, status, variant: { stock } }]);
    assert.equal(result.cart[0].quantity, expected);
    assert.equal(result.adjustments.length, 1);
  }
});

test("partial, mismatched or invalid inventory never reduces cart quantities", () => {
  for (const rows of [[], [{ ...pair, variantId: "other" }], [{ ...pair, status: "available", variant: { stock: 0 } }]]) {
    assert.throws(() => reconcile([line], rows), { code: "INVENTORY_UNAVAILABLE" });
  }
});

test("pending snapshots cannot migrate to a different account", async () => {
  await assert.rejects(mergeGuest("b".repeat(24), guest), { code: "ACCOUNT_MISMATCH" });
});

test("expired migration IDs cannot be reapplied", async () => {
  const migrationId = (Date.now() - 8 * 86400000) + ":" + randomUUID();
  await assert.rejects(mergeGuest(accountId, { ...guest, migrationId }), { code: "MIGRATION_EXPIRED" });
});

test("an unseen stale revision must refresh first", async (t) => {
  t.mock.method(ShoppingState, "findOne", () => ({ select: () => ({ lean: async () => ({ ...empty, revision: 1 }) }) }));
  await assert.rejects(mergeGuest(accountId, guest), { code: "SHOPPING_CONFLICT" });
});

test("offline inventory does not save selections or mark migration complete", async (t) => {
  t.mock.method(ShoppingState, "findOne", () => ({ select: () => ({ lean: async () => null }) }));
  const write = t.mock.method(ShoppingState, "create", async () => {});
  await assert.rejects(mergeGuest(accountId, guest), { code: "DATABASE_UNAVAILABLE" });
  assert.equal(write.mock.callCount(), 0);
});
