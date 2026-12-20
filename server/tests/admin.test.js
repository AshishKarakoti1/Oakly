import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";

Object.assign(process.env, {
  JWT_SECRET: randomBytes(32).toString("hex"), NODE_ENV: "test",
  MONGODB_URI: "mongodb://127.0.0.1/oakly_test", CLIENT_ORIGIN: "http://localhost:5173",
  PORT: "5000",
});
const { default: app } = await import("../src/app.js");
const { signSession } = await import("../src/utils/sessionToken.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());
const url = "http://127.0.0.1:" + server.address().port + "/api/v1/admin/access";
const id = randomBytes(12).toString("hex");
const token = signSession(id, randomBytes(12).toString("hex"), Math.floor(Date.now()/1000)+600);
const access = () => fetch(url, { headers: { Cookie: "oakly_session=" + token } });

test("admin access requires authentication", async () => {
  assert.equal((await fetch(url)).status, 401);
});
test("revoked sessions cannot access admin routes", async (t) => {
  t.mock.method(Session, "exists", async () => null);
  assert.equal((await access()).status, 401);
});
test("current database role governs access on every request", async (t) => {
  t.mock.method(Session, "exists", async () => true);
  let role = "customer";
  t.mock.method(User, "findById", () => ({ select: async () => ({ _id: id, role }) }));
  assert.equal((await access()).status, 403);
  role = "admin";
  const response = await access();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { success: true, data: { role } });
  role = "customer";
  assert.equal((await access()).status, 403);
});

test("dashboard enforces server roles and handles unavailable storage", async (t) => {
  const endpoint = url.replace("/access", "/dashboard");
  assert.equal((await fetch(endpoint)).status, 401);
  t.mock.method(Session, "exists", async () => true);
  let role = "customer";
  t.mock.method(User, "findById", () => ({ select: async () => ({ _id: id, role }) }));
  const read = () => fetch(endpoint, { headers: { Cookie: "oakly_session=" + token } });
  assert.equal((await read()).status, 403);
  role = "admin";
  assert.equal((await read()).status, 503);
});
