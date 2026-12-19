import test from "node:test";
import assert from "node:assert/strict";
import { prepareProfile } from "../src/utils/profile.js";

const user = { firstName: "Ashish", lastName: "Karakoti", email: "test@example.org" };
const prepare = (fields) => prepareProfile(user, { ...user, ...fields });

test("whitespace-only edits produce no update", () => {
  assert.deepEqual(prepare({ firstName: " Ashish " }).changes, {});
});
test("only changed names are sent", () => {
  assert.deepEqual(prepare({ firstName: " Sam ", email: "new@example.org", role: "admin" }).changes,
    { firstName: "Sam" });
});
test("a surname can be removed", () => {
  assert.deepEqual(prepare({ lastName: " " }), { errors: {}, changes: { lastName: "" } });
});
test("first name is required", () => {
  assert.ok(prepare({ firstName: " " }).errors.firstName);
});
test("both names accept 80 characters and reject 81", () => {
  for (const field of ["firstName", "lastName"]) {
    assert.ok(!prepare({ [field]: "x".repeat(80) }).errors[field]);
    assert.ok(prepare({ [field]: "x".repeat(81) }).errors[field]);
  }
});
