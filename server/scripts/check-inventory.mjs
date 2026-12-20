import ShoppingState from "../src/models/ShoppingState.js";
import Order from "../src/models/Order.js";
import { previewCheckout } from "../src/services/checkout.service.js";
import { placeOrder } from "../src/services/order.service.js";
import { buildCatalogue } from "../seeds/catalogue.js";
import Product from "../src/models/Product.js";
import Category from "../src/models/Category.js";
let server;
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";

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
  const email = "owner@example.test";
  const u = await User.create({ firstName: "Test", email, passwordHash: "$2b$12$"+"a".repeat(53) });
  const session = await Session.create({ userId: u._id, expiresAt: new Date(Date.now()+60000) });

  Object.assign(process.env, { NODE_ENV:"test", JWT_SECRET:"a".repeat(64),
    MONGODB_URI:"mongodb://" + host + "/oakly?replicaSet=" + rs, CLIENT_ORIGIN:"http://localhost:5173" });
  const { default:app } = await import("../src/app.js");
  const { signSession } = await import("../src/utils/sessionToken.js");
  const { groups, items } = await buildCatalogue();
  await Category.insertMany(groups);
  await Product.init();
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/v1";
  const root = "/admin/inventory";
  const headers = { "Content-Type":"application/json" };
  async function call(path, expected, method="GET", body) {
    const res = await fetch(base+path, { method, headers, body:JSON.stringify(body) });
    const json = await res.json();
    assert.equal(res.status, expected, path+" "+JSON.stringify(json.error));
    return json.data;
  }
  await call(root,401);
  headers.Cookie = "oakly_session=" + signSession(u._id, session._id, Math.floor(Date.now()/1000)+60);
  await call(root,403);
  await call(root+"/oak",403,"PATCH",{});
  await User.updateOne({_id:u._id},{role:"admin"});
  await call(root+"/oak",403,"PATCH",{});
  headers["X-Oakly-Request"]="1";

  await Product.insertMany(items);
  await Order.init();
  await ShoppingState.init();
  const dashboard = await call("/admin/dashboard",200);
  assert.equal((await call(root,200)).total,105);
  for (const status of ["low","out"]) {
    assert.equal((await call(root+"?status="+status,200)).total,dashboard[status]);
  }
  assert.equal((await call(root+"?q=.*",200)).total,0);
  const p = items[0], v = p.variants[0];
  const url = root+"/"+v.id;
  const change = (expectedStock,delta,status=200) => call(url,status,"PATCH",{expectedStock,delta});
  await change(v.stock,-v.stock-1,400);
  await change(p.variants[1].stock,1,409);
  await change(v.stock,1-v.stock);
  await change(v.stock,1,409);
  assert.equal((await call(root+"?q="+v.id,200)).items[0].stock,1);
  const user = { id:String(u._id),email };
  await ShoppingState.create({userId:user.id,revision:1,cart:[{productId:p.id,variantId:v.id,quantity:1}]});
  const preview = await previewCheckout(user.id,1);
  const input = { revision:1,previewId:preview.previewId,idempotencyKey:randomUUID(),paymentMethod:"cod",
    address:{fullName:"Test User",mobile:"9876543210",building:"1",locality:"Sector 1",
      city:"Mohali",state:"Punjab",pinCode:"160071"} };
  const [checkout, response] = await Promise.all([
    placeOrder(user,input).then(() => true, e => {
      assert.ok(["INSUFFICIENT_STOCK","PREVIEW_CHANGED","CHECKOUT_BLOCKED","CART_UNAVAILABLE"].includes(e.code),e.code);
      return false;
    }),
    fetch(base+url,{method:"PATCH",headers,body:JSON.stringify({expectedStock:1,delta:-1})}),
  ]);
  assert.equal(response.status,checkout ? 409 : 200);
  assert.equal(await Order.countDocuments(),checkout ? 1 : 0);
  const stored = await Product.findOne({id:p.id});
  assert.equal(stored.variants[0].stock,0);
  assert.equal(stored.variants[1].stock,p.variants[1].stock);
  await change(0,4);
  await Product.updateOne({id:p.id},{$set:{isActive:false}});
  await change(4,1,409);
  assert.equal((await call(root+"?q="+v.id,200)).total,0);
  console.log("Inventory API, filters, stale edits and last-unit checkout race passed.");
} finally {
  server?.close();
  await mongoose.disconnect();
  await client.close();
  if (child.pid && child.exitCode === null) child.kill();
  await stopped;
  await rm(path, { recursive: true, force: true, maxRetries: 4 });
}



