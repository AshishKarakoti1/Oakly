import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import ShoppingState from "../src/models/ShoppingState.js";
import { cartSchema, selectionSchema } from "../src/validators/shopping.validator.js";
import { editSelection, readShopping, saveShopping } from "../src/services/shopping.service.js";

const userId = randomBytes(12).toString("hex");
const pair = { productId: "prd-001", variantId: "forma-sofa-oatmeal" };
const item = { ...pair, quantity: 2 };
const params = { variantId: pair.variantId };
const body = { productId: pair.productId, revision: 1 };

test("one shopping document per account, with empty lists by default", async () => {
  const state = new ShoppingState({ userId });
  await state.validate();
  assert.equal(state.cart.length + state.wishlist.length, 0);
  assert.ok(ShoppingState.schema.indexes().some(([fields, opts]) => fields.userId && opts.unique));
});

test("distinct configurations coexist; duplicate lines and nonpositive quantities fail", async () => {
  await new ShoppingState({ userId, cart: [item, { ...item, variantId: "forma-sofa-olive" }],
    wishlist: [pair] }).validate();
  for (const data of [{ cart: [item, item] }, { wishlist: [pair, pair] },
    { cart: [{ ...item, quantity: 0 }] }]) {
    await assert.rejects(new ShoppingState({ userId, ...data }).validate());
  }
});

test("only cart PUT accepts quantities; IDs, price and revision are validated", () => {
  const valid = (extra) => cartSchema.safeParse({ params, body: { ...body, quantity: 1, ...extra } }).success;
  assert.ok(valid({}));
  for (const extra of [{ userId }, { price: 1 }, { quantity: 0 }, { quantity: 1.5 },
    { quantity: "1" }, { revision: -1 }, { revision: undefined }, { productId: "bad id" }]) {
    assert.equal(valid(extra), false);
  }
  assert.ok(!selectionSchema.safeParse({ params, body: { ...body, quantity: 2 } }).success);
});

function mockState(t, state) {
  t.mock.method(ShoppingState, "findOne", (query) => {
    assert.deepEqual(query, { userId });
    return { select: () => ({ lean: async () => state }) };
  });
}

test("missing state reads as an empty revision zero without writing", async (t) => {
  mockState(t, null);
  assert.deepEqual(await readShopping(userId), { cart: [], wishlist: [], revision: 0 });
});

test("stale revision is rejected before editing", async (t) => {
  mockState(t, { cart: [], wishlist: [], revision: 2 });
  await assert.rejects(editSelection(userId, "cart", true, { ...pair, revision: 1 }),
    { code: "SHOPPING_CONFLICT" });
});

test("concurrent first insert reports a recoverable conflict", async (t) => {
  t.mock.method(ShoppingState, "create", async () => {
    throw Object.assign(new Error(), { code: 11000, keyPattern: { userId: 1 } });
  });
  await assert.rejects(saveShopping(userId, 0, { cart: [item] }), { code: "SHOPPING_CONFLICT" });
});

test("atomic update matches both account and revision", async (t) => {
  t.mock.method(ShoppingState, "findOneAndUpdate", (filter, update) => {
    assert.deepEqual(filter, { userId, revision: 2 });
    assert.deepEqual(update, { $set: { cart: [item] }, $inc: { revision: 1 } });
    return { lean: async () => null };
  });
  await assert.rejects(saveShopping(userId, 2, { cart: [item] }), { code: "SHOPPING_CONFLICT" });
});

test("retired configurations can be removed while preserving the other list", async (t) => {
  mockState(t, { cart: [item], wishlist: [pair], revision: 3 });
  t.mock.method(ShoppingState, "findOneAndUpdate", (_, update) => {
    assert.deepEqual(update.$set, { cart: [] });
    return { lean: async () => ({ userId, cart: [], wishlist: [pair], revision: 4 }) };
  });
  const result = await editSelection(userId, "cart", true, { ...pair, revision: 3 });
  assert.deepEqual(result, { cart: [], wishlist: [pair], revision: 4 });
});
