import { spawnSync } from "node:child_process";
import User from "../src/models/User.js";
import Session from "../src/models/Session.js";
import { promoteAdmin } from "../src/services/promoteAdmin.js";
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
  function cli(...args) {
    return spawnSync(process.execPath, ["scripts/promote-admin.mjs", email, ...args], {
      windowsHide: true, encoding: "utf8", env: { ...process.env, NODE_ENV: "test",
        CLIENT_ORIGIN: "http://localhost:5173", JWT_SECRET: "a".repeat(64),
        MONGODB_URI: "mongodb://" + host + "/oakly?replicaSet=" + rs }
    });
  }
  assert.equal(cli().status, 0);
  assert.equal(cli("--confirm","0".repeat(24)).status, 1);
  assert.equal((await User.findById(u._id)).role, "customer");
  const remove = Session.deleteMany;
  try {
    Session.deleteMany = async () => { throw new Error("forced rollback"); };
    await assert.rejects(promoteAdmin(email, String(u._id)), /forced rollback/);
  } finally { Session.deleteMany = remove; }
  assert.equal((await User.findById(u._id)).role, "customer");
  assert.ok(await Session.exists({ _id: session._id }));
  const result = cli("--confirm",String(u._id));
  assert.equal(result.status, 0, result.stderr);
  assert.equal((await User.findById(u._id)).role, "admin");
  assert.equal(await Session.exists({ _id: session._id }), null);
  assert.match(cli("--confirm",String(u._id)).stdout, /Already an admin/);
  console.log("Preview, mismatch, rollback, promotion, revocation and repeat passed.");
} finally {
  await mongoose.disconnect();
  await client.close();
  if (child.pid && child.exitCode === null) child.kill();
  await stopped;
  await rm(path, { recursive: true, force: true, maxRetries: 4 });
}

