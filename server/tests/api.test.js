import { randomBytes } from "node:crypto";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { z } from "zod";
import { validate } from "../src/middleware/validate.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = randomBytes(32).toString("hex");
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

test("invalid product slugs fail before any database lookup", async () => {
  for (const slug of ["Forma_Sofa", "bad--slug", "a".repeat(121)]) {
    const res = await fetch(base + "/api/v1/products/" + slug);
    assert.equal(res.status, 400);
    const { error } = await res.json();
    assert.equal(error.code, "VALIDATION_ERROR");
    assert.equal(error.details[0].field, "params.slug");
  }
});

for (const path of ["/categories", "/products/forma-sofa"]) {
  test(path + " reports an offline database without claiming data is missing", async () => {
    const res = await fetch(base + "/api/v1" + path);
    assert.equal(res.status, 503);
    assert.equal((await res.json()).error.code, "DATABASE_UNAVAILABLE");
  });
}

test("invalid listing filters return 400 before querying MongoDB", async () => {
  for (const query of ["page=0", "limit=49", "sort=unknown", "inStock=yes",
    "minPrice=-1", "minPrice=50&maxPrice=49", "page=2&page=3", "color[$ne]=grey"]) {
    const res = await fetch(base + "/api/v1/products?" + query);
    assert.equal(res.status, 400, query);
    assert.equal((await res.json()).error.code, "VALIDATION_ERROR");
  }
});

test("valid repeated filters reach the listing service even when offline", async () => {
  const res = await fetch(base + "/api/v1/products?color=grey&color=green&material=wood");
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error.code, "DATABASE_UNAVAILABLE");
});

const savedPair = { productId: "prd-001", variantId: "forma-sofa-oatmeal" };
const resolveBatch = (items) => fetch(base + "/api/v1/variants/resolve", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }),
});

test("batch resolution rejects empty, oversized, incomplete or price-bearing requests", async () => {
  for (const items of [[], Array(201).fill(savedPair), [{}], [{ ...savedPair, price: 1 }]]) {
    const res = await resolveBatch(items);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, "VALIDATION_ERROR");
  }
});

test("invalid related slugs and variant IDs fail validation", async () => {
  for (const path of ["/products/bad_slug/related", "/variants/bad_id"]) {
    const res = await fetch(base + "/api/v1" + path);
    assert.equal(res.status, 400);
  }
});

test("offline batch returns an error instead of unavailable selections", async () => {
  const res = await resolveBatch([savedPair]);
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error.code, "DATABASE_UNAVAILABLE");
});

test("offline related and variant endpoints return 503", async () => {
  for (const path of ["/products/forma-sofa/related", "/variants/forma-sofa-oatmeal"]) {
    const res = await fetch(base + "/api/v1" + path);
    assert.equal(res.status, 503);
  }
});
