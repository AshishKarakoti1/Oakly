import test from "node:test";
import assert from "node:assert/strict";
import { paymentChoice } from "../src/utils/paymentChoice.js";

test("online payment defaults to a successful simulation without claiming a paid status", () => {
  assert.deepEqual(paymentChoice("simulated"), { paymentMethod: "simulated", simulateFailure: false });
});

test("failure is explicit and can be switched back to success", () => {
  assert.deepEqual(paymentChoice("simulated", "failure"), { paymentMethod: "simulated", simulateFailure: true });
  assert.equal(paymentChoice("simulated", "success").simulateFailure, false);
});

test("COD never carries a previous failure selection", () => {
  assert.deepEqual(paymentChoice("cod", "failure"), { paymentMethod: "cod", simulateFailure: false });
});

test("missing and unsupported selections cannot create payment options", () => {
  assert.equal(paymentChoice(), null);
  assert.equal(paymentChoice("card"), null);
  assert.equal(paymentChoice("simulated", "paid"), null);
});
