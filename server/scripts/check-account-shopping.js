import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import mongoose from "mongoose";
import { buildCatalogue } from "../seeds/catalogue.js";
import Product from "../src/models/Product.js";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";
import ShoppingState from "../src/models/ShoppingState.js";

// Use a disposable loopback instance. Never use the project's .env or Atlas.
const host = "127.0.0.1";
const probe = createServer().listen(0, host);
await once(probe, "listening");
const port = probe.address().port;
await new Promise(resolve => probe.close(resolve));
const dir = await mkdtemp(join(tmpdir(), "oakly-0911-"));
const child = spawn("mongod", ["--dbpath", dir, "--bind_ip", host, "--port", String(port),
  "--logpath", join(dir, "mongo.log"), "--wiredTigerCacheSizeGB", "0.25"],
  { windowsHide: true, stdio: "ignore" });
const closed = new Promise(resolve => child.once("close", resolve));
let server;
try {
  await once(child, "spawn");
  const uri = "mongodb://" + host + ":" + port + "/oakly_" + randomBytes(8).toString("hex");
  Object.assign(process.env, {
    NODE_ENV: "test", CLIENT_ORIGIN: "http://localhost:5173", PORT: "5000",
    JWT_SECRET: randomBytes(32).toString("hex"), MONGODB_URI: uri,
  });
  const { default: app } = await import("../src/app.js");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const info = await mongoose.connection.db.admin().serverStatus();
  assert.equal(info.pid, child.pid, "Expected the temporary MongoDB process");
  await Promise.all([Product.init(), User.init(), Session.init(), ShoppingState.init()]);
  const { items } = await buildCatalogue();
  await Product.insertMany(items);
  server = app.listen(0, host);
  await once(server, "listening");
  const base = "http://" + host + ":" + server.address().port + "/api/v1";

  async function send(path, cookie = "", body, method = "POST", expected = 200) {
    const response = await fetch(base + path, {
      method: body === undefined ? "GET" : method,
      headers: { Cookie: cookie, Origin: process.env.CLIENT_ORIGIN,
        "X-Oakly-Request": "1", "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await response.json();
    if (expected) assert.equal(response.status, expected, path + " " + (json.error?.code ?? ""));
    return { status: response.status, data: json.data, error: json.error,
      cookie: response.headers.get("set-cookie")?.split(";")[0] };
  }

  const password = randomBytes(20).toString("hex");
  const login = email => send("/auth/login", "", { email, password });
  for (const email of ["one@example.org", "two@example.org"]) {
    await send("/auth/register", "", { email, password, firstName: "Test" });
  }
  const a = await login("one@example.org");
  const otherDevice = await login("one@example.org");
  const b = await login("two@example.org");
  const read = async cookie => (await send("/shopping", cookie)).data;
  const initial = { revision: 0, cart: [], wishlist: [] };
  assert.deepEqual(await read(a.cookie), initial);
  const pair = { productId: "prd-001", variantId: "forma-sofa-oatmeal" };
  const change = (cookie, revision, quantity) => send("/shopping/cart/items/" + pair.variantId,
    cookie, { productId: pair.productId, revision, quantity }, "PUT", 0);
  const race = await Promise.all([change(a.cookie, 0, 1), change(otherDevice.cookie, 0, 2)]);
  assert.deepEqual(race.map(r => r.status).sort(), [200, 409]);
  const first = await read(a.cookie);
  assert.equal(first.revision, 1);
  assert.deepEqual(await read(b.cookie), initial);
  console.log("PASS  Concurrent first writes and account isolation");

  const guest = {
    accountId: a.data.user.id, migrationId: Date.now() + ":" + randomUUID(), revision: 1,
    cart: [{ ...pair, quantity: 2 }], wishlist: [pair, pair],
  };
  const merge = (cookie, payload, status) => send("/shopping/merge", cookie, payload, "POST", status);
  await merge(b.cookie, guest, 403);
  const results = await Promise.all([merge(a.cookie, guest), merge(otherDevice.cookie, guest)]);
  assert.deepEqual(results.map(r => r.data.replayed).sort(), [false, true]);
  const merged = await read(a.cookie);
  assert.equal(merged.cart[0].quantity, first.cart[0].quantity + 2);
  assert.equal(merged.revision, 2);
  assert.deepEqual(merged.wishlist, [pair]);
  assert.equal((await merge(a.cookie, { ...guest, wishlist: [] }, 409)).error.code, "MIGRATION_MISMATCH");
  assert.equal((await change(a.cookie, 2, 1)).status, 200);
  const retry = await merge(otherDevice.cookie, guest);
  assert.equal(retry.data.replayed, true);
  assert.equal(retry.data.cart[0].quantity, 1);
  assert.equal(retry.data.revision, 3);
  console.log("PASS  Simultaneous merge, changed payload rejection and delayed retry");

  const stock = await merge(a.cookie, { ...guest, revision: 3,
    migrationId: Date.now() + ":" + randomUUID(), cart: [
      { ...pair, quantity: 99 },
      { ...pair, variantId: "forma-sofa-rust-velvet", quantity: 3 },
      { ...pair, variantId: "retired", quantity: 2 },
    ] });
  assert.deepEqual(stock.data.cart.map(item => item.quantity), [8, 1, 2]);
  assert.deepEqual(stock.data.adjustments.map(item => item.reason), ["stock_limit", "sold_out", "unavailable"]);
  assert.deepEqual(await read(b.cookie), initial);
  assert.equal((await ShoppingState.findOne({ userId: guest.accountId }).select("+appliedMigrations")).appliedMigrations.length, 2);
  console.log("PASS  Stock caps, sold-out and unavailable configurations");

  await send("/auth/logout", a.cookie, {});
  await send("/shopping", a.cookie, undefined, "GET", 401);
  assert.equal((await read(otherDevice.cookie)).revision, 4);
  const signedInAgain = await login("one@example.org");
  assert.deepEqual(await read(signedInAgain.cookie), await read(otherDevice.cookie));
  console.log("PASS  Logout isolation and persistence across sign-in");
} finally {
  if (server) await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect();
  if (child.exitCode === null && child.pid) child.kill();
  await closed;
  await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
