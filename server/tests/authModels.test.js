import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcrypt";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";

// Low cost for this disposable fixture only.
const passwordHash = await bcrypt.hash("test fixture only", 4);
const input = { firstName: "  Ashish  ", email: " Test@Example.com ", passwordHash };

test("user normalizes names and email and defaults to customer", async () => {
  const user = new User(input);
  await user.validate();
  assert.equal(user.firstName, "Ashish");
  assert.equal(user.lastName, "");
  assert.equal(user.email, "test@example.com");
  assert.equal(user.role, "customer");
});

test("invalid account fields and unexpected keys are rejected", async () => {
  for (const [key, value] of Object.entries({
    firstName: " ", lastName: "x".repeat(81), email: "invalid",
    passwordHash: "plaintext", role: "owner",
  })) {
    await assert.rejects(new User({ ...input, [key]: value }).validate(),
      (error) => Boolean(error.errors[key]));
  }
  assert.throws(() => new User({ ...input, password: "unexpected" }), { name: "StrictModeError" });
});

test("password hash is excluded by default and removed during serialization", () => {
  const user = new User(input);
  assert.equal(User.schema.path("passwordHash").options.select, false);
  assert.equal(user.passwordHash, passwordHash);
  assert.equal("passwordHash" in user.toObject(), false);
  assert.equal("passwordHash" in JSON.parse(JSON.stringify(user)), false);
});

test("email has a unique index", () => {
  assert.ok(User.schema.indexes().some(([keys, options]) => keys.email === 1 && options.unique));
});

test("session requires a valid owner and expiry", async () => {
  const userId = new User(input)._id;
  await new Session({ userId, expiresAt: new Date(Date.now() + 60000) }).validate();
  await assert.rejects(new Session().validate(), (err) =>
    Boolean(err.errors.userId && err.errors.expiresAt));
  await assert.rejects(new Session({ userId, expiresAt: "invalid" }).validate());
});

test("session indexes support owner lookup and absolute expiry", () => {
  const indexes = Session.schema.indexes();
  assert.ok(indexes.some(([keys]) => keys.userId === 1));
  assert.ok(indexes.some(([keys, options]) =>
    keys.expiresAt === 1 && options.expireAfterSeconds === 0));
});
