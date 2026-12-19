import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { requireRole } from "../src/middleware/requireRole.js";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";

const key = randomBytes(32);
process.env.NODE_ENV = "test";
process.env.CLIENT_ORIGIN = "http://localhost:5173";
process.env.JWT_SECRET = key.toString("hex");
process.env.MONGODB_URI = "mongodb://127.0.0.1/oakly_test";
process.env.PORT = "5000";
const { default: app } = await import("../src/app.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());


const { signSession } = await import("../src/utils/sessionToken.js");
const url = "http://127.0.0.1:" + server.address().port + "/api/v1/users/me";
const id = () => randomBytes(12).toString("hex");

function patch(body, userId, headers = {}) {
  const token = userId && signSession(userId, id(), Math.floor(Date.now() / 1000) + 300);
  return fetch(url, {
    method: "PATCH", body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", "X-Oakly-Request": "1",
      Cookie: token ? "oakly_session=" + token : "", ...headers },
  });
}

function database(t) {
  t.mock.method(Session, "exists", async () => true);
  const profile = { firstName: "Test", lastName: "Name", role: "customer", email: "test@example.org" };
  t.mock.method(User, "findById", (_id) => ({ select: () => ({ _id, ...profile }) }));
  return t.mock.method(User, "findByIdAndUpdate", async (_id, update) =>
    ({ _id, ...profile, ...update.$set, passwordHash: "private" }));
}

test("profile changes require login and trusted JSON writes", async () => {
  assert.equal((await patch({ firstName: "Test" })).status, 401);
  assert.equal((await patch({}, id(), { Origin: "https://example.org" })).status, 403);
  assert.equal((await patch({}, id(), { "X-Oakly-Request": "" })).status, 403);
});

test("PATCH binds to the session owner and only sets submitted fields", async (t) => {
  const update = database(t);
  const owner = id();
  const res = await patch({ firstName: "  Ashish  " }, owner);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const [target, changes, options] = update.mock.calls[0].arguments;
  assert.equal(target, owner);
  assert.deepEqual(changes, { $set: { firstName: "Ashish" } });
  assert.equal(options.runValidators, true);
  assert.deepEqual((await res.json()).data.user, {
    id: owner, firstName: "Ashish", lastName: "Name", role: "customer", email: "test@example.org",
  });
});

test("empty last name clears the optional surname", async (t) => {
  database(t);
  const res = await patch({ lastName: " " }, id());
  assert.equal((await res.json()).data.user.lastName, "");
});

test("invalid or protected fields reject the entire update", async (t) => {
  const update = database(t);
  for (const body of [{}, { firstName: " " }, { lastName: "x".repeat(81) }, { firstName: null },
    { firstName: "Test", role: "admin" }, { email: "new@example.org" }, { password: "test" },
    { passwordHash: "test" }, { userId: id() }, { $set: { role: "admin" } }]) {
    assert.equal((await patch(body, id())).status, 400);
  }
  assert.equal(update.mock.callCount(), 0);
});

test("role checks distinguish missing identity, forbidden and allowed", () => {
  const check = (user) => requireRole("admin")({}, { locals: { user } }, (err) => err?.status ?? 200);
  assert.equal(check(), 401);
  assert.equal(check({ role: "customer" }), 403);
  assert.equal(check({ role: "admin" }), 200);
});

test("profile limit is per account across sessions", async (t) => {
  database(t);
  const owner = id();
  for (let i = 0; i < 30; i++) assert.equal((await patch({ lastName: "Test" }, owner)).status, 200);
  assert.equal((await patch({ lastName: "Test" }, owner)).status, 429);
  assert.equal((await patch({ lastName: "Test" }, id())).status, 200);
});

test("credentialed preflight permits PATCH from the storefront", async () => {
  const res = await fetch(url, { method: "OPTIONS", headers: {
    Origin: process.env.CLIENT_ORIGIN, "Access-Control-Request-Method": "PATCH",
  } });
  assert.match(res.headers.get("access-control-allow-methods"), /PATCH/);
  assert.equal(res.headers.get("access-control-allow-credentials"), "true");
});
