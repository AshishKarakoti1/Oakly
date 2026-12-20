import test from "node:test";
import assert from "node:assert/strict";
import { safeReturnTo } from "../src/routes/authNavigation.js";

globalThis.process.env.VITE_API_URL = "/api/v1";
const { parseHistory, historyPath, orderPage } = await import("../src/services/api/orderHistory.js");
const order = {
  orderId: "a".repeat(24), firstItem: { productName: "Chair" }, createdAt: "2026-12-19T22:00:00Z",
  currency: "INR", total: 18499, itemCount: 1,
};
const meta = { page: 2, limit: 10, total: 11, totalPages: 2, hasNextPage: false };

test("page links preserve the list and details return path through login", () => {
  assert.equal(historyPath(1), "/account/orders");
  assert.equal(safeReturnTo(historyPath(2)), "/account/orders?page=2");
  const path = "/account/orders/" + order.orderId + "?page=2";
  assert.equal(safeReturnTo(path), path);
});
test("invalid page input returns to the first page", () => {
  assert.equal(orderPage("12"), 12);
  for (const raw of [null, "", "-2", "1.5", "1e3", "1000001"]) assert.equal(orderPage(raw), 1);
});
test("history supports a partially filled last page", () => {
  const response = { data: [order], meta };
  assert.deepEqual(parseHistory(response, 2), response);
});
test("empty history is distinct from invalid data", () => {
  const empty = { data: [], meta: { ...meta, page: 1, total: 0, totalPages: 0 } };
  assert.deepEqual(parseHistory(empty, 1), empty);
  assert.throws(() => parseHistory({ data: [], meta }, 2), { code: "INVALID_RESPONSE" });
});
test("invalid summaries and stale pages fail before rendering", () => {
  for (const patch of [{ orderId: "bad" }, { firstItem: null }, { createdAt: "bad" }, { total: 1.25 }]) {
    assert.throws(() => parseHistory({ data: [{ ...order, ...patch }], meta }, 2), { code: "INVALID_RESPONSE" });
  }
  assert.throws(() => parseHistory({ data: [order], meta }, 1), { code: "INVALID_RESPONSE" });
});
