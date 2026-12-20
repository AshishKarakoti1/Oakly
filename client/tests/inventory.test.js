import test, { after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";

const item = { id:"sofa-ash", name:"Sofa", variant:"Ash", stock:3, color:"#aabbcc" };
const calls = [];
const server = createServer(async (req,res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = raw && JSON.parse(raw);
  calls.push({url:req.url, method:req.method, header:req.headers["x-oakly-request"], body});
  res.setHeader("Content-Type","application/json");
  if (body.expectedStock === 1) {
    res.statusCode = 409;
    return res.end(JSON.stringify({success:false,error:{code:"STOCK_CHANGED"}}));
  }
  const data = body ? {id:item.id,stock:body.expectedStock+body.delta} :
    {total:1,totalPages:1,limit:12,page:1,threshold:5,items:[item]};
  res.end(JSON.stringify({success:true,data}));
}).listen(0,"127.0.0.1");
await once(server,"listening");
after(() => server.close());
globalThis.process.env.VITE_API_URL = "http://127.0.0.1:"+server.address().port+"/api/v1";
const api = await import("../src/services/api/inventory.js");

test("inventory search and pagination preserve valid filters", async () => {
  assert.equal(api.stockPage("q=oak&status=low&junk=x",2),"/admin/inventory?q=oak&status=low&page=2");
  assert.equal(api.stockPage("status=invalid&page=3",1),"/admin/inventory");
  assert.deepEqual((await api.loadStock("status=low")).items,[item]);
  assert.equal(calls.at(-1).url,"/api/v1/admin/inventory?status=low");
});
test("quantity preview checks boundaries", () => {
  assert.equal(api.resultingStock(3,-3),0);
  assert.equal(api.resultingStock(0,2),2);
  for (const delta of [0,-4,0.1,1000001,NaN]) assert.equal(api.resultingStock(3,delta),null);
});
test("adjustment sends a signed delta and the quantity displayed",async () => {
  assert.equal(await api.adjustStock(item,-2),1);
  assert.deepEqual(calls.at(-1),{url:"/api/v1/admin/inventory/sofa-ash",method:"PATCH",
    header:"1",body:{expectedStock:3,delta:-2}});
});
test("stale stock never retries automatically",async () => {
  const n = calls.length;
  await assert.rejects(api.adjustStock({...item,stock:1},2),{code:"STOCK_CHANGED"});
  await assert.rejects(api.adjustStock({...item,id:"../bad"},2),{code:"INVALID_ADJUSTMENT"});
  assert.equal(calls.length,n+1);
});
