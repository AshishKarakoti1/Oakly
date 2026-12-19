import test, { after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";

const origin = "http://localhost:5173";
const key = randomBytes(32);
Object.assign(process.env, {
  NODE_ENV: "test", PORT: "5000", CLIENT_ORIGIN: origin,
  MONGODB_URI: "mongodb://127.0.0.1/oakly_test", JWT_SECRET: key.toString("hex"),
});
const { default: app } = await import("../src/app.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());
const url = "http://127.0.0.1:" + server.address().port + "/api/v1/auth/login";
const credentials = { email: " TEST@example.org ", password: " test password 123 " };
const user = new User({
  firstName: "Test", email: "test@example.org",
  passwordHash: await bcrypt.hash(credentials.password, 4),
});

function post(body = credentials, headers = {}) {
  return fetch(url, {
    method: "POST", body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", "X-Oakly-Request": "1", Origin: origin, ...headers },
  });
}

function fakeDatabase(t, account) {
  t.mock.method(User, "findOne", (filter) => {
    assert.deepEqual(filter, { email: user.email });
    return { select(field) { assert.equal(field, "+passwordHash"); return account; } };
  });
  return t.mock.method(Session.prototype, "save", async function () { return this; });
}

test("login returns a public customer and a signed seven-day session cookie", async (t) => {
  const save = fakeDatabase(t, user);
  const res = await post();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(res.headers.get("access-control-allow-credentials"), "true");
  assert.deepEqual(await res.json(), { success: true, data: { user: {
    id: String(user._id), email: user.email, firstName: "Test", lastName: "", role: "customer",
  } } });
  const cookie = res.headers.get("set-cookie");
  assert.match(cookie, /^oakly_session=/);
  for (const attribute of ["HttpOnly", "Path=/", "SameSite=Lax", "Max-Age=604800"]) {
    assert.ok(cookie.includes(attribute));
  }
  assert.ok(!cookie.includes("Secure"));
  const claims = jwt.verify(cookie.split(";")[0].split("=")[1], key, {
    algorithms: ["HS256"], issuer: "oakly-api", audience: "oakly-storefront",
  });
  assert.equal(save.mock.callCount(), 1);
  const session = save.mock.calls[0].this;
  assert.equal(claims.sid, String(session._id));
  assert.equal(claims.sub, String(user._id));
  assert.equal(String(session.userId), claims.sub);
  assert.equal(session.expiresAt.getTime(), claims.exp * 1000);
  assert.ok(Math.abs(claims.exp - claims.iat - 604800) <= 1);
});

for (const account of [null, user]) {
  test(account ? "incorrect password" : "unknown email", async (t) => {
    const save = fakeDatabase(t, account);
    const res = await post({ ...credentials, password: "incorrect password" });
    assert.equal(res.status, 401);
    assert.equal(res.headers.has("set-cookie"), false);
    assert.equal(save.mock.callCount(), 0);
    assert.deepEqual((await res.json()).error, {
      code: "INVALID_CREDENTIALS", message: "Incorrect email or password.",
    });
  });
}

test("login rejects extra fields and oversized passwords", async () => {
  assert.equal((await post({ ...credentials, role: "admin" })).status, 400);
  assert.equal((await post({ ...credentials, password: "a".repeat(73) })).status, 400);
});

test("login requires a trusted browser origin and custom header", async () => {
  assert.equal((await post(credentials, { Origin: "https://example.org" })).status, 403);
  assert.equal((await post(credentials, { "X-Oakly-Request": "" })).status, 403);
});

test("session storage failure never sets a cookie", async (t) => {
  const save = fakeDatabase(t, user);
  save.mock.mockImplementation(async () => { throw new Error("storage failed"); });
  t.mock.method(console, "error", () => {});
  const res = await post();
  assert.equal(res.status, 500);
  assert.equal(res.headers.has("set-cookie"), false);
});
