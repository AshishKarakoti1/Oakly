import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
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
function post(body, headers = {}) {
  return fetch("http://127.0.0.1:" + server.address().port + "/api/v1/orders", {
    method: "POST", body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", "X-Oakly-Request": "1",
      Cookie: "oakly_session=" + token, ...headers },
  });
}
function auth(t, role = "customer") {
  t.mock.method(Session, "exists", async () => true);
  t.mock.method(User, "findById", (_id) => ({ select: () => ({ _id, role }) }));
}

const body = {
  revision: 1, previewId: "b".repeat(64), idempotencyKey: "12345678-1234-4321-8123-123456789abc",
  paymentMethod: "cod", address: { fullName: "Test User", mobile: "9876543210",
    building: "12", locality: "Sector 1", city: "Mohali", state: "Punjab", pinCode: "160071" },
};

test("orders require the customer session and trusted JSON writes", async (t) => {
  assert.equal((await post(body, { Cookie: "" })).status, 401);
  assert.equal((await post(body, { Origin: "https://example.org" })).status, 403);
  assert.equal((await post(body, { "X-Oakly-Request": "" })).status, 403);
  assert.equal((await post(body, { "Content-Type": "text/plain" })).status, 415);
  auth(t, "admin");
  assert.equal((await post(body)).status, 403);
});

test("order submissions reject client pricing, identity and payment overrides", async (t) => {
  auth(t);
  for (const patch of [{ userId: owner }, { total: 1 }, { paymentStatus: "paid" },
    { simulateFailure: "false" }, { idempotencyKey: undefined }, { previewId: "" }]) {
    const result = await post({ ...body, ...patch });
    assert.equal(result.status, 400);
    assert.equal((await result.json()).error.code, "VALIDATION_ERROR");
  }
});

test("order body limit applies before authentication and disables caching", async () => {
  const result = await post({ ...body, extra: "a".repeat(9000) });
  assert.equal(result.status, 413);
  assert.equal(result.headers.get("cache-control"), "no-store");
});

test("valid orders fail safely when MongoDB is unavailable", async (t) => {
  auth(t);
  const result = await post(body);
  assert.equal(result.status, 503);
  assert.equal((await result.json()).error.code, "DATABASE_UNAVAILABLE");
});
