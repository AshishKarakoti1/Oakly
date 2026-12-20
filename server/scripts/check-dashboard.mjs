import Order from "../src/models/Order.js";
import Product from "../src/models/Product.js";
import { dashboard } from "../src/services/dashboard.js";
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
  await mongoose.connect("mongodb://" + host + "/oakly?replicaSet=" + rs,
    { serverSelectionTimeoutMS: 10000 });

  const empty = await dashboard();
  assert.deepEqual(empty, { threshold: 5, products: 0, low: 0, out: 0, orders: 0,
    pending: 0, paid: 0, recent: [], alerts: [] });
  await Product.collection.insertMany([true, false].map((isActive, i) => ({
    id: "p"+i, slug: "p"+i, name: "Chair", isActive,
    variants: [6,5,1,2,3,4,0].map(stock => ({ id: i+"-"+stock, name: "Oak", stock })),
  })));
  await Order.collection.insertMany(["placed","processing","shipped","delivered","cancelled","placed"]
    .map((status, i) => ({ status, createdAt: new Date(1000*i), total: 100+i,
      paymentStatus: i < 2 ? "pending" : "paid", email: "private@example.test",
      userId: new mongoose.Types.ObjectId(), idempotencyKey: String(i) })));
  const d = await dashboard();
  assert.deepEqual([d.products,d.low,d.out,d.orders,d.pending,d.paid], [1,5,1,6,3,310]);
  assert.deepEqual(d.recent.map(o => o.total), [105,104,103,102,101]);
  assert.deepEqual(d.alerts.map(v => v.stock), [0,1,2,3,4]);
  assert.ok(!JSON.stringify(d).includes("private@example.test"));
  console.log("Dashboard aggregation checks passed.");
} finally {
  await mongoose.disconnect();
  await client.close();
  if (child.pid && child.exitCode === null) child.kill();
  await stopped;
  await rm(path, { recursive: true, force: true, maxRetries: 4 });
}


