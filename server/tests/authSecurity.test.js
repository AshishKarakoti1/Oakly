import test, { after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";

const origin = "https://shop.example.org";
Object.assign(process.env, {
  NODE_ENV: "production", CLIENT_ORIGIN: origin, PORT: "5000",
  MONGODB_URI: "mongodb://127.0.0.1/oakly_test", JWT_SECRET: randomBytes(32).toString("hex"),
});
const { default: app } = await import("../src/app.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());
const base = "http://127.0.0.1:" + server.address().port + "/api/v1/";
const body = { email: "test@example.org", password: "a test passphrase" };
const account = new User({
  email: body.email, firstName: "Test", passwordHash: await bcrypt.hash(body.password, 4),
});

function send(path, data, headers = {}) {
  return fetch(base + path, {
    method: path === "users/me" ? "PATCH" : "POST",
    headers: { Origin: origin, "X-Oakly-Request": "1", "Content-Type": "application/json", ...headers },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });
}

test("malformed account requests cannot be cached", async () => {
  for (const path of ["auth/login", "users/me"]) {
    const res = await send(path, "{");
    assert.equal(res.status, 400);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal((await res.json()).error.code, "INVALID_JSON");
  }
});

test("account JSON limit leaves the larger catalogue budget intact", async () => {
  const data = { padding: "x".repeat(9000) };
  const res = await send("auth/register", data);
  assert.equal(res.status, 413);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal((await send("variants/resolve", data)).status, 400);
});

test("untrusted origins cannot write or read credentialed responses", async () => {
  for (const Origin of ["null", "https://other.example.org"]) {
    const res = await send("auth/logout", {}, { Origin });
    assert.equal(res.status, 403);
    assert.equal(res.headers.has("access-control-allow-origin"), false);
    assert.equal(res.headers.has("set-cookie"), false);
  }
});

test("production sign-in and sign-out cookies have matching scope", async (t) => {
  t.mock.method(User, "findOne", () => ({ select: () => account }));
  t.mock.method(Session.prototype, "save", async () => {});
  const login = await send("auth/login", body);
  const logout = await send("auth/logout", {});
  for (const res of [login, logout]) {
    assert.equal(res.status, 200);
    const cookie = res.headers.get("set-cookie");
    for (const item of ["Secure", "HttpOnly", "SameSite=Lax", "Path=/"]) {
      assert.ok(cookie.split("; ").includes(item));
    }
    assert.ok(!cookie.includes("Domain="));
  }
});

function outage() {
  throw Object.assign(new Error("private diagnostic"), { name: "MongoNetworkError" });
}

async function checkUnavailable(res) {
  assert.equal(res.status, 503);
  assert.equal(res.headers.has("set-cookie"), false);
  assert.equal((await res.json()).error.code, "DATABASE_UNAVAILABLE");
}

test("registration and login handle database outages consistently", async (t) => {
  t.mock.method(User, "create", outage);
  t.mock.method(User, "findOne", outage);
  await checkUnavailable(await send("auth/register", { ...body, firstName: "Test" }));
  await checkUnavailable(await send("auth/login", body));
});

test("a failed session write issues no cookie", async (t) => {
  t.mock.method(User, "findOne", () => ({ select: () => account }));
  t.mock.method(Session.prototype, "save", outage);
  await checkUnavailable(await send("auth/login", body));
});

test("service outages do not exhaust the login failure budget", async (t) => {
  t.mock.method(User, "findOne", outage);
  for (let i = 0; i < 11; i++) await checkUnavailable(await send("auth/login", body));
});

test("ten rejected login requests trigger a retry window", async () => {
  for (let i = 0; i < 10; i++) assert.equal((await send("auth/login", {})).status, 400);
  const res = await send("auth/login", {});
  assert.equal(res.status, 429);
  assert.equal((await res.json()).error.code, "LOGIN_LIMIT");
  assert.ok(Number(res.headers.get("retry-after")) > 0);
});

