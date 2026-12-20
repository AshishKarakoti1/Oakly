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
  const root = "/admin/products";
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
  await call(root,403,"POST",{});
  await User.updateOne({_id:u._id},{role:"admin"});
  await call(root,403,"POST",{});
  headers["X-Oakly-Request"]="1";
  const body = items[0].toObject();
  for (const k of ["id","_id","createdAt","gallery","isActive"]) delete body[k];
  body.variants.forEach(v => delete v.image);
  await call(root,400,"POST",{...body,subcategory:"unknown"});
  const p = await call(root,201,"POST",body);
  assert.equal(p.gallery[0].src,null);
  await call(root,409,"POST",body);
  await call(root,409,"POST",{...body,slug:"other"});
  const url = root+"/"+p.id;
  assert.equal((await call(url,200)).slug,body.slug);
  assert.equal((await call(root+"?q=Forma&limit=1",200)).total,1);
  assert.equal((await call(root+"?q=.*",200)).total,0);
  const variants = body.variants.map(v => ({...v}));
  variants.forEach(v => delete v.stock);
  const version = p.version;
  await call(url,400,"PATCH",{version,variants:variants.slice(1)});
  await call(url,400,"PATCH",{version,variants:body.variants});
  await Product.updateOne({id:p.id},{$inc:{"variants.0.stock":-1}});
  variants[0].price++;
  const saved = await call(url,200,"PATCH",{version,variants,name:"Updated",
    addVariants:[{...body.variants[0],id:"new-colour",name:"Blue"}]});
  assert.equal(saved.variants[0].stock,body.variants[0].stock-1);
  assert.equal(saved.variants[0].price, variants[0].price);
  assert.equal(saved.variants.length,variants.length+1);
  assert.equal(saved.version,version+1);
  await call(url,409,"PATCH",{version,name:"Stale"});
  const archived = await call(url+"/visibility",200,"PATCH",{version:saved.version,isActive:false});
  await call("/products/"+body.slug,404);
  assert.equal((await call(root+"?status=archived",200)).total,1);
  await call(url+"/visibility",200,"PATCH",{version:archived.version,isActive:true});
  await call("/products/"+body.slug,200);
  await call(url,404,"DELETE");
  console.log("Product API checks passed.");
} finally {
  server?.close();
  await mongoose.disconnect();
  await client.close();
  if (child.pid && child.exitCode === null) child.kill();
  await stopped;
  await rm(path, { recursive: true, force: true, maxRetries: 4 });
}


