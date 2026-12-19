import test from "node:test";
import assert from "node:assert/strict";

globalThis.process.env.VITE_API_URL = "/api/v1";
const { selectionRequest } = await import("../src/services/api/accountShopping.js");
const pair = { productId: "forma-sofa", variantId: "forma-sofa-oatmeal" };
const state = { revision: 4, cart: [{ ...pair, quantity: 2 }], wishlist: [pair] };

test("account additions send the new total and the shared revision", () => {
  const request = selectionRequest(state, "cart", { ...pair, type: "add", quantity: 1, stock: 5 });
  assert.deepEqual(request, {
    path: "/shopping/cart/items/forma-sofa-oatmeal",
    method: "PUT",
    data: { productId: pair.productId, quantity: 3, revision: 4 },
  });
  assert.equal(state.cart[0].quantity, 2);
});

test("setting a quantity replaces the previous count", () => {
  const request = selectionRequest(state, "cart", { ...pair, type: "setQuantity", quantity: 1 });
  assert.equal(request.data.quantity, 1);
});

test("wishlist toggles are specific to each configuration", () => {
  const action = { ...pair, type: "toggle" };
  assert.equal(selectionRequest(state, "wishlist", action).method, "DELETE");
  assert.equal(selectionRequest(state, "wishlist", { ...action, variantId: "another" }).method, "PUT");
});

test("removal sends only the product and revision", () => {
  const request = selectionRequest(state, "cart", { ...pair, type: "remove" });
  assert.equal(request.method, "DELETE");
  assert.deepEqual(request.data, { productId: pair.productId, revision: 4 });
});
