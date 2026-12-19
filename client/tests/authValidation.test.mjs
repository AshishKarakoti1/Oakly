import test from "node:test";
import assert from "node:assert/strict";
import { validateAuth } from "../src/utils/authValidation.js";

const fields = { firstName: " Ashish ", email: " Test@Example.org ", password: " a passphrase with spaces " };
const check = (changes) => validateAuth("register", { ...fields, ...changes });

test("registration trims names, normalizes email and preserves password spaces", () => {
  const result = check({ lastName: " Karakoti " });
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.values, { firstName: "Ashish", lastName: "Karakoti",
    email: "test@example.org", password: fields.password });
});

test("login sends only credentials", () => {
  const result = validateAuth("login", { ...fields, role: "admin" });
  assert.deepEqual(result.values, { email: "test@example.org", password: fields.password });
});

test("surname is optional and first name cannot be blank", () => {
  assert.equal(check({}).values.lastName, "");
  assert.ok(check({ firstName: "  " }).errors.firstName);
});

test("name limits match the server", () => {
  for (const name of ["firstName", "lastName"]) {
    assert.ok(check({ [name]: "a".repeat(81) }).errors[name]);
    assert.ok(!check({ [name]: "a".repeat(80) }).errors[name]);
  }
});

test("email validation handles plus tags, missing domains and invalid separators", () => {
  assert.ok(!check({ email: "ashish+oakly@example.org" }).errors.email);
  for (const email of ["", "test@", "a..b@test.org", "a@-example.org", "a@b", "a b@example.org"]) {
    assert.ok(check({ email }).errors.email);
  }
});

test("password minimum counts Unicode code points", () => {
  assert.ok(check({ password: "\u{1F337}".repeat(14) }).errors.password);
  assert.ok(!check({ password: "\u{1F337}".repeat(15) }).errors.password);
});

test("password maximum counts UTF-8 bytes", () => {
  assert.ok(!check({ password: "\u00e9".repeat(36) }).errors.password);
  assert.ok(check({ password: "\u00e9".repeat(37) }).errors.password);
  assert.ok(check({ password: "a".repeat(73) }).errors.password);
});

test("validation reports errors in form order", () => {
  assert.deepEqual(Object.keys(check({ firstName: "", email: "", password: "" }).errors),
    ["firstName", "email", "password"]);
});
