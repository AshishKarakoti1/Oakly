import test from "node:test";
import assert from "node:assert/strict";
import { safeReturnTo, routeAccess } from "../src/routes/authNavigation.js";
import { checkoutState } from "../src/routes/checkoutState.js";

const cart = { ready: true, busy: false, resolution: {}, lines: [{ available: true }] };

test("checkout survives sign-in without allowing arbitrary destinations", () => {
  assert.equal(routeAccess("guest", false), "login");
  assert.equal(safeReturnTo("/checkout"), "/checkout");
  assert.equal(safeReturnTo("/checkout/"), "/checkout/");
  assert.equal(routeAccess("authenticated", false), "allow");
  for (const path of ["//checkout", "/checkout/../login", "/checkout/unknown", "https://example.org/checkout"]) {
    assert.equal(safeReturnTo(path), "/account");
  }
});

test("only a resolved nonempty cart can enter checkout", () => {
  assert.equal(checkoutState(cart), "ready");
  assert.equal(checkoutState({ ...cart, lines: [] }), "empty");
  assert.equal(checkoutState({ ...cart, resolution: { error: {} } }), "error");
  assert.equal(checkoutState({ ...cart, resolution: { loading: true } }), "waiting");
});

test("wait for account migration and pending shopping writes", () => {
  assert.equal(checkoutState({ ...cart, ready: false }), "waiting");
  assert.equal(checkoutState({ ...cart, busy: true }), "waiting");
});

test("one invalid line blocks the entire cart", () => {
  for (const line of [{ unresolved: true }, { available: false }, {}]) {
    assert.equal(checkoutState({ ...cart, lines: [...cart.lines, line] }), "blocked");
  }
});
