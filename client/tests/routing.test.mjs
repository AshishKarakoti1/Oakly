import test from "node:test";
import assert from "node:assert/strict";
import config from "../vercel.json" with { type: "json" };

test("API requests go to Oakly on Render first", () => {
  assert.deepEqual(config.rewrites[0], {
    source: "/api/:path*",
    destination: "https://oakly-api.onrender.com/api/:path*",
  });
});

test("React Router fallback comes last", () => {
  assert.deepEqual(config.rewrites.at(-1), {
    source: "/(.*)",
    destination: "/index.html",
  });
});