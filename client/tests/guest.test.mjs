import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { loadCart, saveCart, loadWishlist, saveWishlist } from "../src/utils/storage.js";
import { getCartSummary, cartReducer } from "../src/reducers/cartReducer.js";
import { wishlistReducer } from "../src/reducers/wishlistReducer.js";

const pair = { productId: "prd-999", variantId: "future-chair" };
const line = { ...pair, quantity: 3 };
const second = { productId: "prd-001", variantId: "forma-sofa-oatmeal" };
const cartKey = "oakly:cart:v1";
const wishKey = "oakly:wishlist:v1";
const store = new Map();

beforeEach(() => {
  store.clear();
  globalThis.window = { localStorage: {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  } };
});

test("existing v1 keys restore unknown IDs without rewriting storage", () => {
  store.set(cartKey, JSON.stringify([line]));
  store.set(wishKey, JSON.stringify([pair]));
  globalThis.window.localStorage.setItem = () => assert.fail("unexpected write");
  assert.deepEqual(loadCart(), [line]);
  assert.deepEqual(loadWishlist(), [pair]);
});

test("round trips keep IDs and quantity only", () => {
  saveCart([{ ...line, price: 100, stock: 0 }]);
  saveWishlist([{ ...line, price: 100 }]);
  assert.deepEqual(JSON.parse(store.get(cartKey)), [line]);
  assert.deepEqual(JSON.parse(store.get(wishKey)), [pair]);
});

test("duplicates merge per pair and different finishes stay distinct", () => {
  const other = { ...line, variantId: "future-chair-green" };
  saveCart([line, line, other]);
  saveWishlist([pair, pair, other]);
  assert.deepEqual(loadCart(), [{ ...line, quantity: 6 }, other]);
  assert.equal(loadWishlist().length, 2);
});

test("malformed entries do not discard valid neighbors", () => {
  store.set(cartKey, JSON.stringify([null, {}, line, { ...line, quantity: -1 }, { ...line, quantity: 0.5 }]));
  assert.deepEqual(loadCart(), [line]);
  store.set(wishKey, "{");
  assert.deepEqual(loadWishlist(), []);
});

test("blocked storage leaves the in-memory arrays usable", () => {
  const items = [line];
  globalThis.window = {};
  assert.equal(saveCart(items), false);
  assert.equal(saveWishlist([pair]), false);
  assert.deepEqual(loadCart(), []);
  assert.deepEqual(items, [line]);
});

test("unresolved lines survive edits to resolved items and keep subtotal pending", () => {
  const items = cartReducer([line], { type: "add", ...second, quantity: 2, stock: 4 });
  const summary = getCartSummary(items, (item) => item.productId === second.productId
    ? { price: 500, variant: { stock: 4 } } : null);
  assert.equal(summary.lines.length, 2);
  assert.equal(summary.lines[0].unresolved, true);
  assert.equal(summary.itemCount, 5);
  assert.equal(summary.subtotal, null);
  saveCart(items);
  assert.deepEqual(loadCart()[0], line);
  assert.deepEqual(cartReducer(items, { type: "remove", ...pair }), [items[1]]);
});

test("sold-out lines remain counted and excluded from known totals", () => {
  const items = [line, { ...second, quantity: 2 }];
  const summary = getCartSummary(items, (item) => ({
    variant: { stock: item.variantId === line.variantId ? 0 : 4 }, price: 500,
  }));
  assert.equal(summary.itemCount, 5);
  assert.equal(summary.subtotal, 1000);
  assert.equal(summary.lines[0].available, false);
});

test("queued cart additions respect stock and require a stock value", () => {
  const action = { type: "add", ...second, quantity: 1, stock: 1 };
  const items = cartReducer([], action);
  assert.equal(items.length, 1);
  assert.equal(cartReducer(items, action), items);
  assert.equal(cartReducer(items, { ...action, stock: undefined }), items);
});

test("wishlist keeps unresolved entries during additions and allows explicit removal", () => {
  const items = wishlistReducer([pair], { type: "add", ...second, known: true });
  saveWishlist(items);
  assert.deepEqual(loadWishlist(), [pair, second]);
  assert.deepEqual(wishlistReducer(items, { type: "remove", ...pair }), [second]);
});
