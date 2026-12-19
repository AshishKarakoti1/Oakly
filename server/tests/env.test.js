import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";

process.env.CLIENT_ORIGIN = "http://localhost:5173";
process.env.MONGODB_URI = "mongodb://127.0.0.1/oakly_test";
process.env.PORT = "5000";
process.env.NODE_ENV = "test";

test("configuration rejects missing or malformed secrets without printing them", async () => {
  for (const [index, value] of [undefined, "short", "x".repeat(64)].entries()) {
    if (value === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = value;
    await assert.rejects(import(`../src/config/env.js?invalid=${index}`), {
      message: "Invalid environment configuration: JWT_SECRET",
    });
  }
});

test("authentication defaults use a seven-day lifetime and production-only secure cookies", async () => {
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  for (const mode of ["development", "test", "production"]) {
    process.env.NODE_ENV = mode;
    process.env.CLIENT_ORIGIN = mode === "production" ? "https://shop.example.org" : "http://localhost:5173";
    const { authConfig } = await import(`../src/config/env.js?mode=${mode}`);
    assert.equal(authConfig.sessionSeconds, 604800);
    assert.equal(authConfig.bcryptRounds, 12);
    assert.equal(authConfig.secureCookie, mode === "production");
  }
});

test("production rejects an insecure storefront origin", async () => {
  process.env.NODE_ENV = "production";
  process.env.CLIENT_ORIGIN = "http://shop.example.org";
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  await assert.rejects(import("../src/config/env.js?http"), /Invalid environment configuration: CLIENT_ORIGIN/);
});
