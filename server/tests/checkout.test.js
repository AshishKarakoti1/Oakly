import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";
import Product from "../src/models/Product.js";
import ShoppingState from "../src/models/ShoppingState.js";
import Order from "../src/models/Order.js";

Object.assign(process.env, {
  NODE_ENV: "test", CLIENT_ORIGIN: "http://localhost:5173", PORT: "5000",
  JWT_SECRET: randomBytes(32).toString("hex"), MONGODB_URI: "mongodb://127.0.0.1/oakly_test",
});
const { default: app } = await import("../src/app.js");
const { signSession } = await import("../src/utils/sessionToken.js");
const { calculatePreview, checkCart } = await import("../src/services/checkout.service.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());

const owner = randomBytes(12).toString("hex");
const token = signSession(owner, randomBytes(12).toString("hex"), Math.floor(Date.now() / 1000) + 300);
const line = { productId: "chair", variantId: "chair-oak", quantity: 1 };
const state = { cart: [line], revision: 3 };
const variant = { id: line.variantId, name: "Oak", color: "#eeeeee", price: 9999, stock: 3 };
const product = { id: "chair", name: "Chair" };
function row(changes = {}) {
  return { ...line, status: "available", product, variant: { ...variant, ...changes } };
}
function preview(price) {
  return calculatePreview(owner, state, [row({ price })]);
}
function post(body, headers = {}) {
  return fetch("http://127.0.0.1:" + server.address().port + "/api/v1/checkout/preview", {
    method: "POST", body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", "X-Oakly-Request": "1",
      Cookie: "oakly_session=" + token, ...headers },
  });
}
function auth(t, role = "customer") {
  t.mock.method(Session, "exists", async () => true);
  t.mock.method(User, "findById", (_id) => ({ select: () => ({ _id, role }) }));
}
function query(value) {
  return { select: () => ({ lean: async () => value }) };
}

test("checkout requires a session, trusted origin, request header and customer role", async (t) => {
  assert.equal((await post({}, { Cookie: "" })).status, 401);
  assert.equal((await post({}, { Origin: "https://example.org" })).status, 403);
  assert.equal((await post({}, { "X-Oakly-Request": "" })).status, 403);
  auth(t, "admin");
  assert.equal((await post({ revision: 3 })).status, 403);
});

test("reject injected totals, missing revision and oversized JSON", async (t) => {
  auth(t);
  for (const body of [{ revision: 3, total: 1 }, {}, { revision: "3" }]) {
    assert.equal((await post(body)).status, 400);
  }
  const response = await post({ extra: "x".repeat(9000) });
  assert.equal(response.status, 413);
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("owner-bound HTTP preview resolves active inventory and returns an order-compatible snapshot", async (t) => {
  auth(t);
  t.mock.method(ShoppingState, "findOne", (filter) => {
    assert.deepEqual(filter, { userId: owner });
    return query({ ...state, wishlist: [line] });
  });
  const db = Product.db;
  t.after(() => { Product.db = db; });
  Product.db = { readyState: 1 };
  t.mock.method(Product, "find", (filter) => {
    assert.deepEqual(filter, { isActive: true, "variants.id": { $in: [variant.id] } });
    return query([{ ...product, variants: [variant] }]);
  });
  const res = await post({ revision: 3 });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const { data } = await res.json();
  assert.equal(data.total, 10498);
  assert.equal(data.items[0].image, null);
  assert.equal(data.wishlist, undefined);
  assert.match(data.previewId, /^[a-f0-9]{64}$/);
  await new Order({ items: data.items }).items[0].validate();
});

test("empty and stale carts fail before inventory lookup", async (t) => {
  auth(t);
  t.mock.method(ShoppingState, "findOne", () => query(null));
  for (const [revision, code] of [[3, "SHOPPING_CONFLICT"], [0, "EMPTY_CART"]]) {
    const res = await post({ revision });
    assert.equal(res.status, 409);
    assert.equal((await res.json()).error.code, code);
  }
});

test("offline inventory returns 503", async (t) => {
  auth(t);
  t.mock.method(ShoppingState, "findOne", () => query(state));
  assert.equal((await post({ revision: 3 })).status, 503);
});

test("shipping is free from exactly INR 10000 and includes quantity", () => {
  assert.equal(preview(9999).shipping, 499);
  assert.equal(preview(10000).total, 10000);
  assert.equal(preview(10001).shipping, 0);
  const result = calculatePreview(owner, { ...state, cart: [{ ...line, quantity: 2 }] }, [row({ price: 5000 })]);
  assert.equal(result.total, 10000);
});

test("preview ID is stable and tracks price, owner and shopping revision", () => {
  const id = preview(9999).previewId;
  assert.equal(preview(9999).previewId, id);
  assert.notEqual(preview(9998).previewId, id);
  assert.notEqual(calculatePreview("another", state, [row()]).previewId, id);
  assert.notEqual(calculatePreview(owner, { ...state, revision: 4 }, [row()]).previewId, id);
});

test("all blocked variants are reported together without a partial checkout", () => {
  const cart = [line, { ...line, variantId: "b" }, { ...line, variantId: "c", quantity: 4 },
    { ...line, variantId: "d" }];
  const rows = [row(), { ...cart[1], status: "unavailable" },
    { ...row({ id: "c" }), variantId: "c" },
    { ...row({ id: "d", stock: 0 }), variantId: "d", status: "sold_out" }];
  assert.throws(() => calculatePreview(owner, { ...state, cart }, rows), (error) => {
    assert.equal(error.code, "CART_UNAVAILABLE");
    assert.deepEqual(error.details.map((item) => item.reason), ["unavailable", "insufficient_stock", "sold_out"]);
    return true;
  });
});

test("reject duplicate lines, invalid quantities, mismatched inventory and unsafe arithmetic", () => {
  for (const cart of [[line, line], [{ ...line, quantity: 0 }]]) {
    assert.throws(() => checkCart({ ...state, cart }, 3), { code: "INVALID_CART" });
  }
  for (const rows of [[], [row({ price: 1.5 })], [row({ id: "other" })], [row({ stock: -1 })]]) {
    assert.throws(() => calculatePreview(owner, state, rows), { code: "CHECKOUT_UNAVAILABLE" });
  }
  assert.throws(() => calculatePreview(owner, { ...state, cart: [{ ...line, quantity: 2 }] },
    [row({ price: Number.MAX_SAFE_INTEGER })]), { code: "CHECKOUT_UNAVAILABLE" });
});
