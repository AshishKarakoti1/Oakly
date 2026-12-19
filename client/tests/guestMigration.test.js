import test from "node:test";
import assert from "node:assert/strict";
import { transfer } from "../src/services/guestMigration.js";

const cart = "oakly:cart:v1";
const pending = "oakly:pending-shopping:v1";
const line = { productId: "forma", variantId: "forma-oatmeal", quantity: 2 };
const snapshot = { revision: 2, cart: [], wishlist: [] };

function setup(t) {
  const store = new Map([[cart, JSON.stringify([line])]]);
  const memory = {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: key => store.delete(key),
  };
  for (const [key, value] of [["localStorage", memory], ["window", Object.assign(new EventTarget(), { localStorage: memory })]]) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  return memory;
}

const run = (submit, owner = "a", revision = 2) =>
  transfer(owner, { ...snapshot, revision }, submit, new AbortController().signal);
const confirm = data => ({ ...data, adjustments: [], revision: data.revision + 1 });

test("retry preserves the original ID and selections with the latest revision", async t => {
  const memory = setup(t);
  let sent;
  await assert.rejects(run(data => { sent = data; throw Error("offline"); }));
  assert.ok(memory.getItem(pending));
  await run(data => {
    assert.deepEqual(data, { ...sent, revision: 3 });
    return confirm(data);
  }, "a", 3);
  assert.equal(memory.getItem(pending), null);
  assert.equal(memory.getItem(cart), null);
  await run(() => assert.fail("empty guest list must not merge"));
});

test("a different customer cannot resume pending guest selections", async t => {
  const memory = setup(t);
  await assert.rejects(run(() => { throw Error("timeout"); }));
  await run(() => assert.fail("wrong customer"), "b");
  assert.ok(memory.getItem(pending));
});

test("failure to stage leaves the guest cart intact", async t => {
  const memory = setup(t);
  memory.setItem = () => { throw Error("quota"); };
  await assert.rejects(run(confirm), /quota/);
  assert.deepEqual(JSON.parse(memory.getItem(cart)), [line]);
});

test("a mismatched receipt leaves a recoverable copy", async t => {
  const memory = setup(t);
  await assert.rejects(run(data => ({ ...confirm(data), migrationId: "other" })));
  assert.deepEqual(JSON.parse(memory.getItem(pending))[0].cart, [line]);
});

test("new guest selections survive an outstanding request", async t => {
  const memory = setup(t);
  await run(data => {
    memory.setItem(cart, JSON.stringify([{ ...line, quantity: 1 }]));
    return confirm(data);
  });
  assert.equal(JSON.parse(memory.getItem(cart))[0].quantity, 1);
});
