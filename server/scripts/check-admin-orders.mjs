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
  const root = "/admin/orders";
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
  await call(root+"/aaaaaaaaaaaaaaaaaaaaaaaa/status",403,"PATCH",{});
  await User.updateOne({_id:u._id},{role:"admin"});
  await call(root+"/aaaaaaaaaaaaaaaaaaaaaaaa/status",403,"PATCH",{});
  headers["X-Oakly-Request"]="1";


  await Promise.all([Order.init(),ShoppingState.init()]);
  const p = items[0];
  await Product.create(p.toObject());
  const stock = async () => (await Product.findOne({id:p.id})).variants.map(v => v.stock);
  const before = await stock();
  const address = {fullName:"Test User",mobile:"9876543210",building:"1",locality:"Sector 1",
    city:"Mohali",state:"Punjab",pinCode:"160071"};
  async function buy(method) {
    const buyer = {id:String(new mongoose.Types.ObjectId()),email:"buyer@example.test"};
    const cart = p.variants.slice(0,2).map((v,i) => ({ productId:p.id, variantId:v.id, quantity:i+1 }));
    await ShoppingState.create({userId:buyer.id,revision:1,cart});
    const preview = await previewCheckout(buyer.id,1);
    const result = await placeOrder(buyer,{revision:1,previewId:preview.previewId,
      idempotencyKey:randomUUID(),paymentMethod:method,address});
    return root+"/"+result.orderId;
  }
  const step = (url,expectedStatus,status,code=200) =>
    call(url+"/status",code,"PATCH",{expectedStatus,status});
  async function race(url, expectedStatus, targets) {
    const results = await Promise.all(targets.map(status => fetch(base+url+"/status",{
      headers,method:"PATCH",body:JSON.stringify({expectedStatus,status}),
    })));
    assert.deepEqual(results.map(r => r.status).sort(),[200,409]);
    return call(url,200);
  }
  assert.equal((await call(root,200)).total,0);
  await call(root+"/aaaaaaaaaaaaaaaaaaaaaaaa",404);
  const paid = await buy("simulated");
  const snapshot = await call(paid,200);
  await call("/orders/"+snapshot.orderId,403);
  await User.updateOne({_id:u._id},{role:"customer"});
  await call("/orders/"+snapshot.orderId,404);
  await User.updateOne({_id:u._id},{role:"admin"});
  for (const q of ["buyer%40example.test","Test%20User",snapshot.orderId,"%23"+snapshot.orderId.slice(-8)]) {
    const page = await call(root+"?q="+q,200);
    assert.equal(page.total,1);
    assert.equal(page.items[0].itemCount,3);
    assert.ok(!page.items[0].address && !page.items[0].email);
  }
  assert.ok(!snapshot.requestFingerprint && !snapshot.idempotencyKey && !snapshot.userId);
  await step(paid,"placed","delivered",409);
  await step(paid,"placed","processing");
  await Product.updateOne({id:p.id},{$set:{isActive:false,name:"Updated"}});
  const cancelled = await race(paid,"processing",["cancelled","cancelled"]);
  assert.equal(cancelled.paymentStatus,"refunded");
  assert.deepEqual(cancelled.items,snapshot.items);
  assert.deepEqual(await stock(),before);
  await step(paid,"processing","cancelled",409);
  assert.deepEqual(await stock(),before);
  assert.equal((await call("/admin/dashboard",200)).paid,0);
  await Product.updateOne({id:p.id},{$set:{isActive:true}});
  const cod = await buy("cod");
  await step(cod,"placed","processing");
  await step(cod,"processing","shipped");
  await step(cod,"shipped","cancelled",409);
  assert.equal((await step(cod,"shipped","delivered")).paymentStatus,"paid");
  await step(cod,"delivered","cancelled",409);
  const baseStock = await stock();
  const broken = await buy("cod");
  const deducted = await stock();
  const missing = p.variants[1].toObject();
  missing.stock = deducted[1];
  await Product.updateOne({id:p.id},{$pull:{variants:{id:missing.id}}});
  await step(broken,"placed","cancelled",409);
  assert.equal((await stock())[0],deducted[0]);
  assert.equal((await call(broken,200)).status,"placed");
  await Product.updateOne({id:p.id},{$push:{variants:{$each:[missing],$position:1}}});
  assert.equal((await step(broken,"placed","cancelled")).paymentStatus,"voided");
  assert.deepEqual(await stock(),baseStock);
  const contested = await buy("cod");
  const held = await stock();
  await step(contested,"placed","processing");
  const winner = await race(contested,"processing",["shipped","cancelled"]);
  assert.deepEqual(await stock(),winner.status==="shipped"?held:baseStock);
  assert.equal((await call(root+"?paymentStatus=refunded&status=cancelled",200)).total,1);
  assert.equal((await call(root+"?paymentMethod=cod&limit=1&page=2",200)).items.length,1);
  console.log("Admin order API, payment changes, ownership, rollback and race checks passed.");
} finally {
  server?.close();
  await mongoose.disconnect();
  await client.close();
  if (child.pid && child.exitCode === null) child.kill();
  await stopped;
  await rm(path, { recursive: true, force: true, maxRetries: 4 });
}





