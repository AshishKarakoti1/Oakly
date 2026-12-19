import test, { after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import User from "../src/models/User.js";
import { registerSchema } from "../src/validators/auth.validator.js";

Object.assign(process.env, {
  NODE_ENV: "test", JWT_SECRET: randomBytes(32).toString("hex"),
  CLIENT_ORIGIN: "http://localhost:5173", PORT: "5000",
  MONGODB_URI: "mongodb://127.0.0.1/oakly_test",
});
const { default: app } = await import("../src/app.js");
const { registrationLimit } = await import("../src/routes/auth.routes.js");
test.beforeEach(() => registrationLimit.resetKey("127.0.0.1"));
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());

const input = { firstName: " Ashish ", email: " ASHISH@example.org ", password: " a test passphrase " };
const valid = (changes) => registerSchema.safeParse({ body: { ...input, ...changes } }).success;
function post(body, headers = {}) {
  return fetch("http://127.0.0.1:" + server.address().port + "/api/v1/auth/register", {
    method: "POST", body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", "X-Oakly-Request": "1", ...headers },
  });
}

test("registration enforces character minimum and UTF-8 byte maximum", () => {
  assert.ok(!valid({ password: "x".repeat(14) }));
  assert.ok(valid({ password: "x".repeat(15) }));
  assert.ok(valid({ password: "\u00e9".repeat(36) }));
  assert.ok(!valid({ password: "\u00e9".repeat(37) }));
});

test("invalid names, email and privilege fields are rejected", async () => {
  assert.ok(!valid({ firstName: "  " }));
  assert.ok(!valid({ email: "invalid" }));
  assert.ok(!valid({ passwordHash: "fake" }));
  const res = await post({ ...input, role: "admin" });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, "VALIDATION_ERROR");
});

test("registration rejects untrusted origins, incorrect headers and non-JSON", async () => {
  assert.equal((await post(input, { Origin: "https://example.org" })).status, 403);
  assert.equal((await post(input, { "X-Oakly-Request": "" })).status, 403);
  assert.equal((await post(input, { "Content-Type": "text/plain" })).status, 415);
});

test("only normalized customer data and a bcrypt hash reach storage", async (t) => {
  const create = t.mock.method(User, "create", async () => ({}));
  const res = await post(input, { Origin: process.env.CLIENT_ORIGIN });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(res.headers.has("set-cookie"), false);
  const saved = create.mock.calls[0].arguments[0];
  assert.equal(saved.firstName, "Ashish");
  assert.equal(saved.email, "ashish@example.org");
  assert.equal(saved.role, "customer");
  assert.ok(!("password" in saved));
  assert.ok(await bcrypt.compare(input.password, saved.passwordHash));
  assert.equal(bcrypt.getRounds(saved.passwordHash), 12);
  assert.deepEqual(Object.keys((await res.json()).data), ["message"]);
});

test("duplicate email gets the same public response as a new email", async (t) => {
  let existing = false;
  t.mock.method(User, "create", async () => {
    if (existing) throw Object.assign(new Error(), { code: 11000, keyPattern: { email: 1 } });
    existing = true;
  });
  const first = await post(input);
  const second = await post(input);
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.deepEqual(await first.json(), await second.json());
});

test("the sixth attempt is rate limited", async () => {
  for (let attempt = 1; attempt <= 5; attempt++) {
    assert.equal((await post({})).status, 400);
  }
  const res = await post({});
  assert.equal(res.status, 429);
  assert.equal((await res.json()).error.code, "REGISTRATION_LIMIT");
});

