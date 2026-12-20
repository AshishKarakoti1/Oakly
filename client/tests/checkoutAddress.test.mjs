import test from "node:test";
import assert from "node:assert/strict";
import { states, validateAddress } from "../src/utils/checkoutAddress.js";

const valid = {
  fullName: "  Aman Singh ", mobile: "+91 98765-43210", building: "Flat 12",
  locality: "Sector 70", city: "Mohali", state: "Punjab", pinCode: "160071",
};

test("trim the name, normalize mobile, fix country and omit account fields", () => {
  const { address, errors } = validateAddress({ ...valid, email: "x", country: "UK" });
  assert.deepEqual(errors, {});
  assert.deepEqual(address, { ...valid, fullName: "Aman Singh", mobile: "9876543210", country: "India", landmark: "" });
});
test("every Indian state and union territory is selectable", () => {
  assert.equal(new Set(states).size, 36);
  for (const state of states) assert.deepEqual(validateAddress({ ...valid, state }).errors, {});
  assert.ok(validateAddress({ ...valid, state: "PB" }).errors.state);
});
test("missing required inputs are reported in form order", () => {
  assert.deepEqual(Object.keys(validateAddress({}).errors),
    ["fullName", "mobile", "building", "locality", "city", "state", "pinCode"]);
});
test("reject malformed PINs and mobile numbers", () => {
  for (const pinCode of ["012345", "12345", "1234567", "16 071"]) {
    assert.ok(validateAddress({ ...valid, pinCode }).errors.pinCode);
  }
  for (const mobile of ["1234567890", "+91 9876", "98765432100", "987654321a"]) {
    assert.ok(validateAddress({ ...valid, mobile }).errors.mobile);
  }
});
test("reject whitespace, embedded control characters and overlong addresses", () => {
  for (const [key, value] of [["building", " "], ["city", "New\nDelhi"], ["landmark", "x".repeat(121)],
    ["locality", "x".repeat(161)], ["fullName", "x".repeat(161)]]) {
    assert.ok(validateAddress({ ...valid, [key]: value }).errors[key]);
  }
});
