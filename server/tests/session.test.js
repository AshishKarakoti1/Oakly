import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import jwt from "jsonwebtoken";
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

const url = "http://127.0.0.1:" + server.address().port + "/api/v1/auth";
const userId = randomBytes(12).toString("hex");
const sid = randomBytes(12).toString("hex");
function sign(extra = {}, secret = key) {
  const payload = {
    sub: userId, sid, exp: Math.floor(Date.now() / 1000) + 600,
    iss: "oakly-api", aud: "oakly-storefront", ...extra,
  };
  if (payload.exp === undefined) delete payload.exp;
  return jwt.sign(payload, secret, { algorithm: "HS256" });
}
const cookie = (token) => token ? { Cookie: "oakly_session=" + token } : {};
const me = (token) => fetch(url + "/me", { headers: cookie(token) });
const logout = (token, headers = {}) => fetch(url + "/logout", {
  method: "POST", body: "{}",
  headers: { ...cookie(token), "Content-Type": "application/json", "X-Oakly-Request": "1", ...headers },
});

test("missing, invalid, expired and incorrectly scoped tokens never reach MongoDB", async (t) => {
  const lookup = t.mock.method(Session, "exists", async () => null);
  for (const token of [null, "bad", sign({ exp: 1 }), sign({ exp: undefined }),
    sign({ sid: "bad" }), sign({ sub: "bad" }), sign({ iss: "other" }),
    sign({ aud: "other" }), sign({}, randomBytes(32))]) {
    const res = await me(token);
    assert.equal(res.status, 401);
    assert.equal((await res.json()).error.code, "UNAUTHENTICATED");
  }
  assert.equal(lookup.mock.callCount(), 0);
});

test("restore requires an unexpired session owned by the JWT subject", async (t) => {
  t.mock.method(Session, "exists", async (query) => {
    assert.equal(query._id, sid);
    assert.equal(query.userId, userId);
    assert.ok(query.expiresAt.$gt instanceof Date);
    return null;
  });
  assert.equal((await me(sign())).status, 401);
});

test("restoration returns current public fields without refreshing the cookie", async (t) => {
  t.mock.method(Session, "exists", async () => ({ _id: sid }));
  const user = { firstName: "Ashish", lastName: "", role: "customer", email: "test@example.org" };
  t.mock.method(User, "findById", (id) => {
    assert.equal(id, userId);
    return { select: () => ({ ...user, _id: id, passwordHash: "private" }) };
  });
  const res = await me(sign());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(res.headers.has("set-cookie"), false);
  assert.deepEqual(await res.json(), { success: true, data: { user: { ...user, id: userId } } });
});

test("deleted accounts cannot restore a session", async (t) => {
  t.mock.method(Session, "exists", async () => ({ _id: sid }));
  t.mock.method(User, "findById", () => ({ select: () => null }));
  assert.equal((await me(sign())).status, 401);
});

test("logout targets only the signed session and clears the cookie", async (t) => {
  const remove = t.mock.method(Session, "deleteOne", async () => ({ deletedCount: 1 }));
  const res = await logout(sign());
  assert.equal(res.status, 200);
  assert.deepEqual(remove.mock.calls[0].arguments[0], { _id: sid, userId });
  assert.match(res.headers.get("set-cookie"), /^oakly_session=;.*1970.*HttpOnly.*SameSite=Lax/);
});

test("logout without a valid token is safe to repeat", async (t) => {
  const remove = t.mock.method(Session, "deleteOne", async () => ({}));
  for (const token of [null, "bad", sign({ exp: 1 })]) {
    assert.equal((await logout(token)).status, 200);
  }
  assert.equal(remove.mock.callCount(), 0);
});

test("logout rejects untrusted writes before deleting sessions", async (t) => {
  const remove = t.mock.method(Session, "deleteOne", async () => ({}));
  for (const headers of [{ Origin: "https://example.org" }, { "X-Oakly-Request": "" }]) {
    assert.equal((await logout(sign(), headers)).status, 403);
  }
  assert.equal(remove.mock.callCount(), 0);
});

test("database outage preserves the cookie and reports an unavailable service", async (t) => {
  const fail = async () => { throw Object.assign(new Error(), { name: "MongoNetworkError" }); };
  t.mock.method(Session, "exists", fail);
  t.mock.method(Session, "deleteOne", fail);
  for (const request of [me, logout]) {
    const res = await request(sign());
    assert.equal(res.status, 503);
    assert.equal(res.headers.has("set-cookie"), false);
  }
});

