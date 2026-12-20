import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import Order from "../src/models/Order.js";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";

Object.assign(process.env, {
  NODE_ENV: "test", CLIENT_ORIGIN: "http://localhost:5173", PORT: "5000",
  JWT_SECRET: randomBytes(32).toString("hex"), MONGODB_URI: "mongodb://127.0.0.1/oakly_test",
});
const { default: app } = await import("../src/app.js");
const { signSession } = await import("../src/utils/sessionToken.js");

const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());

const owner = randomBytes(12).toString("hex");
const token = signSession(owner, randomBytes(12).toString("hex"), Math.floor(Date.now() / 1000) + 300);
const id = randomBytes(12).toString("hex");
function get(path = "", signedIn = true) {
  return fetch("http://127.0.0.1:" + server.address().port + "/api/v1/orders" + path, {
    headers: signedIn ? { Cookie: "oakly_session=" + token } : {},
  });
}
function auth(t, role = "customer") {
  t.mock.method(Session, "exists", async () => true);
  t.mock.method(User, "findById", (_id) => ({ select: () => ({ _id, role }) }));
}
function online(t) {
  const db = Order.db;
  t.after(() => { Order.db = db; });
  Order.db = { readyState: 1 };
}

test("both order reads require a signed-in customer", async (t) => {
  auth(t, "admin");
  for (const path of ["", "/" + id]) {
    assert.equal((await get(path, false)).status, 401);
    assert.equal((await get(path)).status, 403);
  }
});

test("reject invalid pagination, owner overrides and malformed IDs", async (t) => {
  auth(t);
  for (const path of ["?page=0", "?page=1.5", "?page=1&page=2", "?limit=21", "?limit=-1",
    "?userId=" + owner, "/bad-id", "/" + id + "?userId=" + owner]) {
    assert.equal((await get(path)).status, 400, path);
  }
});

test("offline order reads never report missing orders or empty history", async (t) => {
  auth(t);
  for (const path of ["", "/" + id]) {
    assert.equal((await get(path)).status, 503);
  }
});

test("empty history defaults to page one and ten orders per page", async (t) => {
  auth(t);
  online(t);
  t.mock.method(Order, "aggregate", async () => [{ count: [], orders: [] }]);
  const res = await get();
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.deepEqual(await res.json(), { success: true, data: [],
    meta: { page: 1, limit: 10, total: 0, totalPages: 0, hasNextPage: false } });
});

test("history scopes both count and page to the session owner", async (t) => {
  auth(t);
  online(t);
  const aggregate = t.mock.method(Order, "aggregate", async () => [{ count: [{ total: 5 }], orders: [] }]);
  const res = await get("?page=2&limit=2");
  assert.deepEqual((await res.json()).meta, { page: 2, limit: 2, total: 5, totalPages: 3, hasNextPage: true });
  const [pipeline] = aggregate.mock.calls[0].arguments;
  assert.equal(pipeline[0].$match.userId.toHexString(), owner);
  assert.deepEqual(pipeline[1].$sort, { createdAt: -1, _id: -1 });
  assert.deepEqual(pipeline[2].$facet.orders.slice(0, 2), [{ $skip: 2 }, { $limit: 2 }]);
});

test("detail query binds the order and owner and returns a public order ID", async (t) => {
  auth(t);
  online(t);
  const lookup = t.mock.method(Order, "findOne", () => ({
    select: () => ({ lean: async () => ({ _id: id, total: 14000 }) }),
  }));
  const res = await get("/" + id);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.deepEqual((await res.json()).data, { orderId: id, total: 14000 });
  assert.deepEqual(lookup.mock.calls[0].arguments[0], { _id: id, userId: owner });
});

test("missing owner-scoped order returns a generic 404", async (t) => {
  auth(t);
  online(t);
  t.mock.method(Order, "findOne", () => ({ select: () => ({ lean: async () => null }) }));
  const res = await get("/" + id);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.code, "ORDER_NOT_FOUND");
});
