import { test, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { z } from "zod";
import { validate } from "../src/middleware/validate.js";

process.env.NODE_ENV = "test";
process.env.PORT = "5000";
process.env.CLIENT_ORIGIN = "http://localhost:5173";
process.env.MONGODB_URI = "mongodb://127.0.0.1/oakly_test";

// Import the app only. server.js would connect to Atlas.
const { default: app } = await import("../src/app.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());
const base = `http://127.0.0.1:${server.address().port}`;

test("health works without a database", async () => {
  const res = await fetch(base + "/api/v1/health");
  assert.equal(res.status, 200);
  assert.equal((await res.json()).data.status, "ok");
});

test("security headers and allowed origin", async () => {
  const origin = process.env.CLIENT_ORIGIN;
  const res = await fetch(base, { headers: { Origin: origin } });
  assert.equal(res.headers.get("access-control-allow-origin"), origin);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.has("x-powered-by"), false);
});

test("other origins receive no CORS permission", async () => {
  const res = await fetch(base, { headers: { Origin: "https://example.org" } });
  assert.equal(res.headers.has("access-control-allow-origin"), false);
});

test("allowed JSON preflight", async () => {
  const res = await fetch(base, {
    method: "OPTIONS",
    headers: {
      Origin: process.env.CLIENT_ORIGIN,
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });
  assert.equal(res.status, 204);
  assert.match(res.headers.get("access-control-allow-methods"), /POST/);
});

for (const [path, status, code, body] of [
  ["/api/v1/ready", 503, "DATABASE_UNAVAILABLE"],
  ["/missing", 404, "ROUTE_NOT_FOUND"],
  ["/missing", 400, "INVALID_JSON", "{"],
  ["/missing", 413, "PAYLOAD_TOO_LARGE", JSON.stringify({ x: "x".repeat(102401) })],
]) {
  test(code, async () => {
    const options = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body } : {};
    const res = await fetch(base + path, options);
    assert.equal(res.status, status);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.equal(data.error.code, code);
    assert.equal(data.error.stack, undefined);
  });
}

test("validation converts valid input and rejects invalid input", () => {
  const check = validate(z.object({ query: z.object({ page: z.coerce.number().int().positive() }) }));
  const res = { locals: {} };
  check({ query: { page: "2" } }, res, (err) => assert.ifError(err));
  assert.equal(res.locals.validated.query.page, 2);
  let failure;
  check({ query: { page: "-1" } }, res, (err) => { failure = err; });
  assert.equal(failure.status, 400);
  assert.equal(failure.details[0].field, "query.page");
});
