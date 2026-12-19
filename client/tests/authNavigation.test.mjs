import { test } from "node:test";
import assert from "node:assert/strict";
import { routeAccess, safeReturnTo } from "../src/routes/authNavigation.js";

test("guests can sign in but cannot open protected routes", () => {
  assert.equal(routeAccess("guest", true), "allow");
  assert.equal(routeAccess("guest", false), "login");
});

test("signed-in users skip guest-only pages", () => {
  assert.equal(routeAccess("authenticated", true), "return");
  assert.equal(routeAccess("authenticated", false), "allow");
});

test("checking and unavailable states never reveal guarded content or redirect", () => {
  for (const guestOnly of [true, false]) {
    assert.equal(routeAccess("checking", guestOnly), "wait");
    assert.equal(routeAccess("unavailable", guestOnly), "retry");
    assert.equal(routeAccess(undefined, guestOnly), "wait");
  }
});

test("account deep links retain the query string and fragment", () => {
  for (const path of ["/account/profile?view=edit#name", "/account/orders", "/account/orders/ABC-12"]) {
    assert.equal(safeReturnTo(path), path);
  }
});

test("public destinations preserve storefront filters", () => {
  for (const path of ["/", "/shop/sofas?color=sand&sort=price", "/products/forma-sofa",
    "/search?q=oak%20chair", "/wishlist", "/cart"]) {
    assert.equal(safeReturnTo(path), path);
  }
});

test("reject external URLs, malformed values and unexpected routes", () => {
  for (const path of [null, {}, 4, "https://example.org", "//example.org", "//", "/\\example.org",
    "/%2fexample.org", "/shop/../login", "/account\n", "/unknown", "javascript:alert(1)"]) {
    assert.equal(safeReturnTo(path), "/account");
  }
});

test("authentication pages cannot redirect to each other", () => {
  for (const path of ["/login", "/LOGIN/", "/register?next=/cart", "/login#form"]) {
    assert.equal(safeReturnTo(path), "/account");
  }
});
