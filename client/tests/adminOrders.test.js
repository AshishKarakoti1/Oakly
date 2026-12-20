import test, { after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { safeReturnTo } from "../src/routes/authNavigation.js";

const id = "a".repeat(24);
const order = {
  orderId:id, createdAt:"2026-12-20T05:00:00Z", status:"placed", paymentStatus:"pending", paymentMethod:"cod",
  currency:"INR", subtotal:100, shipping:10, total:110, email:"buyer@example.test",
  address:{fullName:"Buyer",mobile:"9876543210",building:"1",locality:"Sector 1",city:"Mohali",
    state:"Punjab",pinCode:"160071",country:"India"},
  items:[{variantId:"oak",productName:"Chair",variantName:"Oak",unitPrice:50,quantity:2}],
};
const calls = [];
const server = createServer(async (req,res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = raw && JSON.parse(raw);
  calls.push({url:req.url,method:req.method,header:req.headers["x-oakly-request"],body});
  res.setHeader("Content-Type","application/json");
  if (body.status === "cancelled") {
    res.statusCode = 409;
    return res.end(JSON.stringify({success:false,error:{code:"ORDER_CHANGED"}}));
  }
  const data = req.url.includes("?") ? {
    page:1,limit:10,total:1,totalPages:1,items:[{...order,customer:"Buyer",itemCount:2}],
  } : {...order,status:body.status || order.status};
  res.end(JSON.stringify({success:true,data}));
}).listen(0,"127.0.0.1");
await once(server,"listening");
after(() => server.close());
globalThis.process.env.VITE_API_URL = "http://127.0.0.1:"+server.address().port+"/api/v1";
const api = await import("../src/services/api/adminOrders.js");

test("order paths preserve filters without putting customer searches in links", () => {
  assert.equal(api.ordersPath("q=buyer&status=placed&paymentStatus=paid",2),
    "/admin/orders?status=placed&paymentStatus=paid&page=2");
  assert.equal(api.ordersPath("status=bad&page=0"),"/admin/orders");
  const path = "/admin/orders/"+id+"?page=2";
  assert.equal(safeReturnTo(path),path);
  assert.equal(safeReturnTo("/admin/orders/incorrect"),"/account");
});
test("list and detail use protected admin endpoints",async () => {
  assert.equal((await api.loadOrders("q=buyer&status=placed")).total,1);
  assert.equal(calls.at(-1).url,"/api/v1/admin/orders?status=placed&q=buyer");
  assert.deepEqual(await api.loadAdminOrder(id),order);
  assert.equal(calls.at(-1).url,"/api/v1/admin/orders/"+id);
});
test("detail rejects inconsistent totals and wrong order IDs", () => {
  for (const patch of [{total:0},{orderId:"b".repeat(24)},{items:[]},{paymentStatus:"other"}]) {
    assert.throws(() => api.verifyOrder({...order,...patch},id),{code:"INVALID_RESPONSE"});
  }
});
test("status patch sends only the transition and expected status",async () => {
  assert.equal((await api.moveOrder(order,"processing")).status,"processing");
  assert.deepEqual(calls.at(-1),{url:"/api/v1/admin/orders/"+id+"/status",method:"PATCH",header:"1",
    body:{expectedStatus:"placed",status:"processing"}});
});
test("invalid steps never reach the API and stale requests are not replayed",async () => {
  const n = calls.length;
  for (const [status,target] of [["placed","shipped"],["shipped","cancelled"],["cancelled","processing"],["delivered","cancelled"]]) {
    await assert.rejects(api.moveOrder({...order,status},target),{code:"INVALID_TRANSITION"});
  }
  await assert.rejects(api.moveOrder(order,"cancelled"),{status:409,code:"ORDER_CHANGED"});
  assert.equal(calls.length,n+1);
});
