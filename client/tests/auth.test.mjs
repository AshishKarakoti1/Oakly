import test from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { authReducer, initialAuth } from "../src/reducers/authReducer.js";

process.env.VITE_API_URL = "/api/v1";
const user = { id: "a".repeat(24), firstName: "Test", lastName: "", email: "test@example.org", role: "customer" };
let last, reply;
axios.defaults.adapter = async (config) => {
  last = config;
  if (reply instanceof Error) throw reply;
  return { data: { success: true, data: reply }, status: 200, headers: {}, config };
};
const api = await import("../src/services/api/auth.js");
const { request } = await import("../src/services/api/client.js");
function failure(status, code, details) {
  return new axios.AxiosError("Failed", "ERR_BAD_REQUEST", {}, null, {
    status, data: { error: { code, message: "Failed", details } },
  });
}

test("session restoration uses credentials and exposes only public fields", async () => {
  reply = { user: { ...user, passwordHash: "hidden" } };
  assert.deepEqual(await api.getCurrentUser(), user);
  assert.equal(last.baseURL, "/api/v1");
  assert.equal(last.url, "/auth/me");
  assert.equal(last.withCredentials, true);
  assert.equal(last.headers.has("X-Oakly-Request"), false);
});

test("only a confirmed missing session becomes guest", async () => {
  reply = failure(401, "UNAUTHENTICATED");
  assert.equal(await api.getCurrentUser(), null);
  for (const error of [failure(503, "DATABASE_UNAVAILABLE"), failure(401, "OTHER")]) {
    reply = error;
    await assert.rejects(api.getCurrentUser(), { status: error.response.status });
  }
  reply = new axios.AxiosError("timeout", "ECONNABORTED");
  await assert.rejects(api.getCurrentUser(), { code: "TIMEOUT" });
});

test("malformed account response is never interpreted as a sign-out", async () => {
  reply = { user: { ...user, id: null } };
  await assert.rejects(api.getCurrentUser(), { code: "INVALID_RESPONSE" });
});

test("registration does not sign in and sends only permitted fields", async () => {
  reply = { message: "Please sign in." };
  assert.equal(await api.register({ ...user, password: "test" }), reply.message);
  assert.equal(last.url, "/auth/register");
  assert.equal(JSON.parse(last.data).role, undefined);
  assert.equal(last.headers.get("X-Oakly-Request"), "1");
  assert.equal(last.withCredentials, true);
  const guest = authReducer(initialAuth, { type: "confirmed", user: null });
  assert.deepEqual(authReducer(guest, { type: "registered" }), guest);
});

test("login preserves password spaces and profile updates omit protected fields", async () => {
  reply = { user };
  assert.deepEqual(await api.login({ ...user, password: " test " }), user);
  assert.deepEqual(JSON.parse(last.data), { email: user.email, password: " test " });
  assert.equal(last.url, "/auth/login");
  await api.updateProfile(user);
  assert.equal(last.method, "patch");
  assert.deepEqual(JSON.parse(last.data), { firstName: "Test", lastName: "" });
});

test("validation details survive the Axios error mapping", async () => {
  const details = [{ field: "body.firstName", message: "Required" }];
  reply = failure(400, "VALIDATION_ERROR", details);
  await assert.rejects(api.updateProfile({ firstName: "" }), { status: 400, details });
});

test("logout sends JSON and the required write header", async () => {
  reply = { message: "Signed out." };
  await api.logout();
  assert.equal(last.url, "/auth/logout");
  assert.equal(last.method, "post");
  assert.equal(last.data, "{}");
  assert.equal(last.headers.get("X-Oakly-Request"), "1");
});

test("failed logout retains identity and failed refresh marks it unverified", () => {
  const signedIn = authReducer(initialAuth, { type: "confirmed", user });
  const failure = { type: "failed", error: { status: 503 } };
  const retained = authReducer(signedIn, { ...failure, operation: "logout" });
  assert.equal(retained.user, user);
  assert.equal(retained.status, "authenticated");
  const offline = authReducer(retained, { ...failure, operation: "restore" });
  assert.equal(offline.status, "unavailable");
  assert.equal(authReducer(offline, { type: "confirmed", user: null }).status, "guest");
});

test("public catalogue requests keep their original options", async () => {
  reply = [];
  await request("/categories");
  assert.notEqual(last.withCredentials, true);
  assert.equal(last.headers.has("X-Oakly-Request"), false);
});
