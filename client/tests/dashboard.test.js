import test from "node:test";
import assert from "node:assert/strict";
globalThis.process.env.VITE_API_URL = "/api/v1";
const { validateDashboard } = await import("../src/services/api/dashboard.js");
const { accountRequest } = await import("../src/services/api/client.js");
const empty = { products: 0, orders: 0, low: 0, out: 0, pending: 0, threshold: 5, paid: 0, recent: [], alerts: [] };
test("dashboard accepts empty stores and rejects malformed data", () => {
  assert.equal(validateDashboard(empty), empty);
  for (const change of [{ paid: -1 }, { alerts: [null] }, { recent: [{}] }, { low: 1.5 }]) {
    assert.throws(() => validateDashboard({ ...empty, ...change }), { code: "INVALID_RESPONSE" });
  }
});
test("dashboard credential scope excludes writes and other admin endpoints", async () => {
  await assert.rejects(accountRequest("/admin/dashboard", { method: "POST" }), { code: "INVALID_ENDPOINT" });
  await assert.rejects(accountRequest("/admin/unknown"), { code: "INVALID_ENDPOINT" });
});
