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
import Order from "../src/models/Order.js";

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

import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { randomBytes } from "node:crypto";

async function runRequests(port) {
  const file = new URL("../postman/Oakly-10.06.postman_collection.json", import.meta.url);
  const { item } = JSON.parse(await readFile(file, "utf8"));
  assert.equal(item.length, 29);
  const values = {};
  let cookie = "";
  function fill(text) {
    return text.replace(/{{(orderId|previewId)}}/g, (_, key) => {
      assert.ok(values[key], "Missing " + key);
      return values[key];
    });
  }
  for (const [index, { name, request }] of item.entries()) {
    const url = new URL(fill(request.url));
    assert.equal(url.origin, "http://127.0.0.1:5010");
    url.port = String(port);
    const headers = Object.fromEntries(request.header.map(({ key, value }) => [key, value]));
    if (cookie) headers.Cookie = cookie;
    const response = await fetch(url, { method: request.method, headers, redirect: "error",
      body: request.body ? fill(request.body.raw) : undefined });
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) cookie = setCookie.split(";")[0];
    const { data, error, meta, success } = await response.json();
    assert.equal(success, response.ok, name);
    switch (index + 1) {
      case 1:
        assert.equal(response.status, 200);
        break;
      case 2:
        assert.equal(response.status, 401);
        assert.ok(error.code === "UNAUTHENTICATED");
        break;
      case 3:
        assert.equal(response.status, 200);
        break;
      case 4:
        assert.equal(response.status, 200);
        assert.ok(data.user.email === "buyer1@example.org");
        break;
      case 5:
        assert.equal(response.status, 409);
        assert.ok(error.code === "EMPTY_CART");
        break;
      case 6:
        assert.equal(response.status, 200);
        assert.ok(data.revision === 1);
        break;
      case 7:
        assert.equal(response.status, 200);
        assert.ok(data.revision === 2 && data.cart.length === 1);
        break;
      case 8:
        assert.equal(response.status, 409);
        assert.ok(error.code === "SHOPPING_CONFLICT");
        break;
      case 9:
        assert.equal(response.status, 400);
        assert.ok(error.code === "VALIDATION_ERROR");
        break;
      case 10:
        assert.equal(response.status, 200);
        assert.ok(data.shipping === 499 && data.total === 6499 && data.items.length === 1);
        values.previewId = data.previewId;
        break;
      case 11:
        assert.equal(response.status, 409);
        assert.ok(error.code === "PREVIEW_CHANGED");
        break;
      case 12:
        assert.equal(response.status, 402);
        assert.ok(error.code === "PAYMENT_FAILED");
        break;
      case 13:
        assert.equal(response.status, 200);
        assert.ok(data.cart.length === 1 && data.revision === 2);
        break;
      case 14:
        assert.equal(response.status, 201);
        assert.ok(data.paymentStatus === "pending" && data.total === 6499 && !data.replayed);
        values.orderId = data.orderId;
        break;
      case 15:
        assert.equal(response.status, 200);
        assert.ok(data.replayed && data.orderId === values.orderId);
        break;
      case 16:
        assert.equal(response.status, 409);
        assert.ok(error.code === "IDEMPOTENCY_CONFLICT");
        break;
      case 17:
        assert.equal(response.status, 200);
        assert.ok(data.cart.length === 0 && data.wishlist.length === 1 && data.revision === 3);
        break;
      case 18:
        assert.equal(response.status, 200);
        assert.ok(data.items[0].unitPrice === 6000 && data.address.city === "Mohali" && !data.idempotencyKey);
        break;
      case 19:
        assert.equal(response.status, 200);
        assert.ok(data.revision === 4 && data.cart.length === 1);
        break;
      case 20:
        assert.equal(response.status, 200);
        assert.ok(data.shipping === 499 && data.total === 6499 && data.items.length === 1);
        values.previewId = data.previewId;
        break;
      case 21:
        assert.equal(response.status, 201);
        assert.ok(data.paymentStatus === "paid" && !data.replayed);
        break;
      case 22:
        assert.equal(response.status, 200);
        assert.ok(meta.total === 2 && meta.hasNextPage && data[0].paymentStatus === "paid" && !data[0].address);
        break;
      case 23:
        assert.equal(response.status, 200);
        assert.ok(!meta.hasNextPage && data[0].orderId === values.orderId);
        break;
      case 24:
        assert.equal(response.status, 200);
        break;
      case 25:
        assert.equal(response.status, 200);
        break;
      case 26:
        assert.equal(response.status, 200);
        assert.ok(data.user.email === "buyer2@example.org");
        break;
      case 27:
        assert.equal(response.status, 200);
        assert.ok(meta.total === 0 && data.length === 0);
        break;
      case 28:
        assert.equal(response.status, 404);
        assert.ok(error.code === "ORDER_NOT_FOUND");
        break;
      case 29:
        assert.equal(response.status, 200);
        break;
    }
    console.log("PASS", name);
  }
  assert.equal(await Order.countDocuments(), 2);
  const chair = await Product.findOne({ id: "chair" }).lean();
  assert.equal(chair.variants[0].stock, 1);
  console.log("PASS 29 requests, exactly two orders and two units deducted");
}

async function exercise() {
  const manual = process.argv.includes("--postman");
  Object.assign(process.env, {
    NODE_ENV: "test", PORT: "5010", CLIENT_ORIGIN: "http://localhost:5173",
    JWT_SECRET: randomBytes(32).toString("hex"), MONGODB_URI: "mongodb://" + host + "/oakly_test",
  });
  const { default: app } = await import("../src/app.js");
  await Promise.all(mongoose.modelNames().map(name => mongoose.model(name).init()));
  await Product.collection.insertOne({
    id: "chair", isActive: true, name: "Chair", slug: "chair",
    variants: [{ id: "chair-oak", name: "Oak", color: "#123456", price: 6000, stock: 3 }],
  });
  const server = app.listen(manual ? 5010 : 0, "127.0.0.1");
  await once(server, "listening");
  try {
    if (!manual) return await runRequests(server.address().port);
    console.log("Ready for one Postman run at http://127.0.0.1:5010/api/v1");
    const input = createInterface({ input: process.stdin, output: process.stdout });
    try {
      await input.question("After the collection finishes, press Enter to stop and clean up. ");
    } finally {
      input.close();
    }
  } finally {
    server.close();
    server.closeAllConnections();
  }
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
