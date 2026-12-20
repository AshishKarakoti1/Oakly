import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import mongoose from "mongoose";
import Product from "../src/models/Product.js";
import ShoppingState from "../src/models/ShoppingState.js";
import Order from "../src/models/Order.js";
import { previewCheckout } from "../src/services/checkout.service.js";
import { placeOrder } from "../src/services/order.service.js";
import { placeOrderSchema } from "../src/validators/order.validator.js";

// Dedicated disposable localhost replica set. Never read the application's database URI.
const probe = createServer().listen(0, "127.0.0.1");
await once(probe, "listening");
const host = "127.0.0.1:" + probe.address().port;
probe.close();
await once(probe, "close");
const path = await mkdtemp(join(tmpdir(), "oakly-order-"));
const rs = "oakly" + randomUUID().replaceAll("-", "");
const child = spawn("mongod", ["--dbpath", path, "--port", host.split(":")[1],
  "--bind_ip", "127.0.0.1", "--replSet", rs, "--oplogSize", "50"],
  { windowsHide: true, stdio: "ignore" });
const stopped = once(child, "close").catch(() => {});
const client = new mongoose.mongo.MongoClient("mongodb://" + host + "/?directConnection=true",
  { serverSelectionTimeoutMS: 12000 });

async function exercise() {
  await Promise.all([Product.init(), ShoppingState.init(), Order.init()]);
  const user = { id: String(new mongoose.Types.ObjectId()), email: "test@example.org" };
  const line = { productId: "chair", variantId: "oak", quantity: 1 };
  const variant = { id: "oak", name: "Oak", color: "#123456", price: 6000, stock: 2 };
  await Product.collection.insertOne({ id: "chair", isActive: true, name: "Chair",
    variants: [variant, { ...variant, id: "ash", stock: 4 }] });
  const cart = [line, { ...line, variantId: "ash" }];
  const wishlist = [{ productId: "chair", variantId: "ash" }];
  await ShoppingState.create({ userId: user.id, revision: 1, cart, wishlist });
  const state = () => ShoppingState.findOne({ userId: user.id }).lean();
  const stock = async () => (await Product.findOne({ id: "chair" }).lean()).variants.map(v => v.stock);
  const preview = await previewCheckout(user.id, 1);
  const input = placeOrderSchema.parse({ body: {
    revision: 1, previewId: preview.previewId, idempotencyKey: randomUUID(), paymentMethod: "cod",
    address: { fullName: "Test User", mobile: "9876543210", building: "1", locality: "Sector 1",
      city: "Mohali", state: "Punjab", pinCode: "160071" },
  } }).body;
  await assert.rejects(placeOrder(user, { ...input, paymentMethod: "simulated", simulateFailure: true }),
    { code: "PAYMENT_FAILED" });
  await Product.updateOne({}, { $inc: { "variants.0.price": 1 } });
  await assert.rejects(placeOrder(user, input), { code: "PREVIEW_CHANGED" });
  await Product.updateOne({}, { $inc: { "variants.0.price": -1 } });
  assert.deepEqual(await stock(), [2, 4]);
  console.log("PASS failed payment and changed catalogue price");

  // Force a conflict after both stock writes and the order insert.
  const update = ShoppingState.updateOne;
  try {
    ShoppingState.updateOne = async () => ({ modifiedCount: 0 });
    await assert.rejects(placeOrder(user, input), { code: "SHOPPING_CONFLICT" });
  } finally {
    ShoppingState.updateOne = update;
  }
  assert.equal(await Order.countDocuments(), 0);
  assert.deepEqual(await stock(), [2, 4]);
  assert.deepEqual((await state()).cart, cart);
  console.log("PASS real transaction rollback after forced cart conflict");

  const pair = await Promise.all([placeOrder(user, input), placeOrder(user, input)]);
  assert.equal(pair[0].orderId, pair[1].orderId);
  assert.equal(pair.filter(result => result.replayed).length, 1);
  assert.equal(pair[0].paymentStatus, "pending");
  assert.equal(await Order.countDocuments(), 1);
  assert.deepEqual(await stock(), [1, 3]);
  assert.deepEqual((await state()).cart, []);
  assert.deepEqual((await state()).wishlist, wishlist);
  assert.equal((await state()).revision, 2);
  await assert.rejects(placeOrder(user, { ...input, paymentMethod: "simulated" }),
    { code: "IDEMPOTENCY_CONFLICT" });
  console.log("PASS concurrent retry, key conflict, COD, cart clearing and wishlist retention");

  const buyers = [1, 2].map(() => ({ ...user, id: String(new mongoose.Types.ObjectId()) }));
  const requests = [];
  for (const buyer of buyers) {
    await ShoppingState.create({ userId: buyer.id, revision: 1, cart: [line] });
    const quote = await previewCheckout(buyer.id, 1);
    requests.push({ ...input, previewId: quote.previewId, paymentMethod: "simulated" });
  }
  const results = await Promise.allSettled(buyers.map((buyer, i) => placeOrder(buyer, requests[i])));
  assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
  assert.equal(results.find(r => r.status === "fulfilled").value.paymentStatus, "paid");
  assert.equal(results.find(r => r.status === "rejected").reason.code, "CART_UNAVAILABLE");
  assert.deepEqual(await stock(), [0, 3]);
  assert.equal(await Order.countDocuments(), 2);
  console.log("PASS two customers competing for the final unit and simulated payment");

  const { listOrders, getOrder } = await import("../src/services/orderHistory.service.js");
  const orderId = pair[0].orderId;
  const detail = await getOrder(user.id, orderId);
  assert.equal(detail.total, 12000);
  assert.equal(detail.address.city, "Mohali");
  assert.equal(detail.items.length, 2);
  for (const field of ["userId", "requestFingerprint", "idempotencyKey", "__v", "_id"]) {
    assert.equal(field in detail, false);
  }
  const missing = String(new mongoose.Types.ObjectId());
  for (const [customer, target] of [[buyers[0].id, orderId], [user.id, missing]]) {
    await assert.rejects(getOrder(customer, target), { status: 404, code: "ORDER_NOT_FOUND" });
  }
  console.log("PASS private order details, foreign owner and missing order");

  // Create two newer snapshots with identical timestamps to exercise the tie-breaker.
  const original = await Order.collection.findOne({ _id: new mongoose.Types.ObjectId(orderId) });
  const createdAt = new Date(original.createdAt.getTime() + 1000);
  const ids = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()];
  for (const _id of ids) {
    await Order.collection.insertOne({ ...original, _id, idempotencyKey: randomUUID(), createdAt });
  }
  const pages = [];
  for (const page of [1, 2, 3, 4]) {
    const result = await listOrders(user.id, { page, limit: 1 });
    assert.equal(result.meta.total, 3);
    assert.equal(result.meta.hasNextPage, page < 3);
    pages.push(...result.data);
  }
  assert.deepEqual(pages.map(row => row.orderId), [String(ids[1]), String(ids[0]), orderId]);
  assert.equal(pages[0].itemCount, 2);
  assert.equal(pages[0].firstItem.variantId, "oak");
  for (const field of ["email", "address", "userId", "idempotencyKey", "requestFingerprint", "items"]) {
    assert.equal(field in pages[0], false);
  }
  console.log("PASS customer-only pagination, tied timestamps and summary privacy");
}

try {
  await once(child, "spawn");
  const admin = client.db("admin");
  const options = await admin.command({ getCmdLineOpts: 1 });
  assert.equal(options.parsed.storage.dbPath, path);
  await admin.command({ replSetInitiate: { _id: rs, members: [{ _id: 0, host }] } });
  for (let i = 0; i < 100; i++) {
    if ((await admin.command({ hello: 1 })).isWritablePrimary) break;
    await delay(150);
  }
  await mongoose.connect("mongodb://" + host + "/oakly_test?replicaSet=" + rs,
    { serverSelectionTimeoutMS: 10000 });
  await exercise();
} finally {
  await mongoose.disconnect();
  await client.close();
  if (child.pid && child.exitCode === null) child.kill();
  await stopped;
  await rm(path, { recursive: true, force: true, maxRetries: 4 });
}
