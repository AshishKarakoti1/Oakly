import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import Order from "../src/models/Order.js";
import { addressSchema, states, previewSchema, placeOrderSchema, orderDetailsSchema }
  from "../src/validators/order.validator.js";

const address = {
  fullName: "Aman Singh", mobile: "9876543210", building: "Flat 12",
  locality: "Sector 70", city: "Mohali", state: "Punjab", pinCode: "160071",
};
const userId = "a".repeat(24);
const body = {
  revision: 2, address, paymentMethod: "cod",
  idempotencyKey: randomUUID(), previewId: "b".repeat(64),
};
const line = {
  productId: "sofa", variantId: "sofa-oak", productName: "Sofa", variantName: "Oak",
  color: "#aa8855", quantity: 2, unitPrice: 4000,
};
function fixture(changes = {}) {
  return new Order({
    userId, email: "test@example.com", address, items: [line],
    subtotal: 8000, shipping: 499, total: 8499, paymentMethod: "cod", paymentStatus: "pending",
    idempotencyKey: body.idempotencyKey, requestFingerprint: "c".repeat(64), ...changes,
  });
}

test("address normalizes mobile and defaults to India", () => {
  assert.equal(new Set(states).size, 36);
  assert.deepEqual(addressSchema.parse({ ...address, mobile: "+91 98765-43210" }),
    { ...address, country: "India", landmark: "" });
});

test("reject invalid address formats and unsupported destinations", () => {
  for (const patch of [{ mobile: "1234567890" }, { pinCode: "012345" }, { pinCode: 160071 },
    { city: " " }, { state: "PB" }, { country: "UK" }, { locality: "x".repeat(161) }]) {
    assert.equal(addressSchema.safeParse({ ...address, ...patch }).success, false);
  }
});

test("checkout accepts only explicit request fields", () => {
  previewSchema.parse({ body: { revision: 0 } });
  placeOrderSchema.parse({ body, params: {}, query: {} });
  for (const patch of [{ userId }, { email: "a@a.in" }, { items: [line] }, { total: 1 },
    { paymentStatus: "paid" }, { revision: -1 }, { revision: 0.5 }, { idempotencyKey: "x" },
    { previewId: "" }, { paymentMethod: "card" }]) {
    assert.equal(placeOrderSchema.safeParse({ body: { ...body, ...patch } }).success, false);
  }
  assert.equal(previewSchema.safeParse({ body: { revision: 0, shipping: 0 } }).success, false);
  orderDetailsSchema.parse({ params: { orderId: userId } });
  assert.equal(orderDetailsSchema.safeParse({ params: { orderId: "bad" } }).success, false);
});

test("COD and simulated orders preserve variant snapshots and image placeholders", async () => {
  const order = fixture();
  await order.validate();
  assert.equal(order.items[0].image, null);
  assert.equal(order.status, "placed");
  assert.equal(order.currency, "INR");
  await fixture({ paymentMethod: "simulated", paymentStatus: "paid",
    items: [line, { ...line, variantId: "sofa-walnut" }],
    subtotal: 16000, shipping: 0, total: 16000 }).validate();
});

test("reject inconsistent order snapshots", async () => {
  for (const patch of [{ items: [] }, { items: [line, line], subtotal: 16000, total: 16499 },
    { items: [{ ...line, quantity: 1.5 }], subtotal: 6000, total: 6499 },
    { subtotal: 8001, total: 8500 }, { total: 1 }, { shipping: -1, total: 7999 },
    { paymentStatus: "paid" }, { paymentMethod: "simulated" }, { userId: null },
    { address: { ...address, pinCode: "123" } }, { currency: "USD" }]) {
    await assert.rejects(fixture(patch).validate(), { name: "ValidationError" });
  }
});

test("retry index is unique per customer", () => {
  assert.ok(Order.schema.indexes().some(([keys, options]) => options.unique &&
    keys.userId === 1 && keys.idempotencyKey === 1 && Object.keys(keys).length === 2));
});
