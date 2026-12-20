import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

const item = { id:"prd-001", slug:"forma", name:"Forma", category:"sofas",
  version:2, isActive:true, stock:0, variantCount:2, minPrice:500, maxPrice:700 };
const list = { total:1, page:1, totalPages:1, limit:12, items:[item] };
const calls = [];
const server = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = raw && JSON.parse(raw);
  calls.push({ url:req.url, method:req.method, headers:req.headers, body });
  res.setHeader("Content-Type","application/json");
  if (body.version === 1) {
    res.statusCode = 409;
    return res.end(JSON.stringify({ success:false, error:{code:"STALE_PRODUCT"} }));
  }
  const data = body ? { ...item, isActive:body.isActive, version:body.version+1 } : list;
  res.end(JSON.stringify({success:true,data}));
}).listen(0,"127.0.0.1");
await once(server,"listening");
after(() => server.close());
globalThis.process.env.VITE_API_URL = "http://127.0.0.1:" + server.address().port + "/api/v1";
const api = await import("../src/services/api/adminProducts.js");

test("query keeps supported filters and removes malformed parameters", () => {
  assert.equal(api.productQuery("q=+oak+&status=active&category=sofas&page=2&limit=99").toString(),
    "q=oak&category=sofas&status=active&page=2");
  assert.equal(api.productQuery("category=../bad&status=other&page=0").toString(),"");
});
test("empty trailing pages move back without losing filters", () => {
  assert.equal(api.pageCorrection("status=active&page=3",{page:3,totalPages:2}),"/admin/products?status=active&page=2");
  assert.equal(api.pageCorrection("page=2",{page:2,totalPages:0}),"/admin/products");
  assert.equal(api.pageCorrection("",{page:1,totalPages:0}),null);
});
test("list uses the product endpoint and rejects invalid stock or versions", async () => {
  assert.deepEqual(await api.loadProducts("q=oak"),list);
  assert.equal(calls.at(-1).url,"/api/v1/admin/products?q=oak&limit=12");
  for (const invalid of [{stock:-1},{version:null},{isActive:"false"}]) {
    assert.throws(() => api.readProducts({...list,items:[{...item,...invalid}]}),{code:"INVALID_RESPONSE"});
  }
});
test("archive and restore send only version and new visibility", async () => {
  for (const isActive of [true,false]) {
    await api.changeVisibility({...item,isActive});
    const call = calls.at(-1);
    assert.equal(call.method,"PATCH");
    assert.equal(call.url,"/api/v1/admin/products/prd-001/visibility");
    assert.equal(call.headers["x-oakly-request"],"1");
    assert.deepEqual(call.body,{version:2,isActive:!isActive});
  }
});
test("stale edits and invalid IDs fail without automatic retries", async () => {
  const before = calls.length;
  await assert.rejects(api.changeVisibility({...item,version:1}),{status:409});
  await assert.rejects(api.changeVisibility({...item,id:"../bad"}),{code:"INVALID_PRODUCT"});
  assert.equal(calls.length,before+1);
});
