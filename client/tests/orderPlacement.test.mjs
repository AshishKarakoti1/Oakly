import test from "node:test";
import assert from "node:assert/strict";
import { safeReturnTo } from "../src/routes/authNavigation.js";

globalThis.process.env.VITE_API_URL = "/api/v1";
const { createAttempt, readOrder } = await import("../src/services/api/orders.js");
const preview = { revision: 4, previewId: "a".repeat(64), total: 9999, items: [] };
const address = { city: "Mohali" };
const payment = { paymentMethod: "cod", simulateFailure: false };
const orderId = "b".repeat(24);

test("duplicate clicks and completed attempts share one POST", async () => {
  let calls = 0;
  const submit = createAttempt(preview, address, payment, async (path, options) => {
    calls++;
    assert.equal(path, "/orders");
    assert.equal(options.method, "POST");
    assert.deepEqual(Object.keys(options.data).sort(),
      ["address", "idempotencyKey", "paymentMethod", "previewId", "revision", "simulateFailure"]);
    return { orderId };
  });
  assert.deepEqual(await Promise.all([submit(), submit()]), [orderId, orderId]);
  assert.equal(await submit(), orderId);
  assert.equal(calls, 1);
});

test("retry after lost confirmation uses identical order body and key", async () => {
  const sent = [];
  const submit = createAttempt(preview, address, payment, async (_, { data }) => {
    sent.push(JSON.stringify(data));
    if (sent.length === 1) throw new Error("timeout");
    return { orderId, replayed: true };
  });
  await assert.rejects(submit(), /timeout/);
  assert.equal(await submit(), orderId);
  assert.equal(sent[0], sent[1]);
});

test("new attempts use fresh keys and preserve the requested simulation", async () => {
  const bodies = [];
  const send = async (_, { data }) => { bodies.push(data); return { orderId }; };
  await createAttempt(preview, address, { paymentMethod: "simulated", simulateFailure: true }, send)();
  await createAttempt(preview, address, payment, send)();
  assert.notEqual(bodies[0].idempotencyKey, bodies[1].idempotencyKey);
  assert.equal(bodies[0].simulateFailure, true);
  assert.equal(bodies[1].simulateFailure, false);
});

test("invalid receipts cannot open confirmation", async () => {
  const submit = createAttempt(preview, address, payment, async () => ({ orderId: "../cart" }));
  await assert.rejects(submit(), { code: "INVALID_RESPONSE" });
  await assert.rejects(readOrder("invalid"), { status: 404 });
});

test("sign-in preserves a valid confirmation deep link only", () => {
  const path = "/checkout/success/" + orderId;
  assert.equal(safeReturnTo(path), path);
  assert.equal(safeReturnTo(path + "/extra"), "/account");
  assert.equal(safeReturnTo("/checkout/success/not-an-id"), "/account");
});
