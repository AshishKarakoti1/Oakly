import test from "node:test";
import assert from "node:assert/strict";

test("API forwarding precedes the browser route fallback", async () => {
  process.env.OAKLY_API_ORIGIN = "https://api.example.org";
  const { config } = await import("../vercel.mjs?valid");
  assert.deepEqual(config.rewrites, [
    { source: "/api/:path*", destination: "https://api.example.org/api/:path*" },
    { source: "/(.*)", destination: "/index.html" },
  ]);
});

test("invalid backend origins stop configuration", async () => {
  for (const [i, value] of ["", "http://api.example.org", "https://api.example.org/api/v1"].entries()) {
    process.env.OAKLY_API_ORIGIN = value;
    await assert.rejects(import("../vercel.mjs?invalid=" + i), /OAKLY_API_ORIGIN/);
  }
});
