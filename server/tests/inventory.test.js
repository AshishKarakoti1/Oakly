import test from "node:test";
import assert from "node:assert/strict";
import { adjustment, inventoryQuery } from "../src/validators/inventory.js";

const valid = body => adjustment.safeParse({params:{variantId:"oak"},body}).success;
test("reject invalid stock, fractional changes, overselling and extra fields", () => {
  for (const delta of [-4,0,1.1,"1",1000001]) assert.equal(valid({expectedStock:3,delta}),false);
  assert.equal(valid({expectedStock:-1,delta:1}),false);
  assert.equal(valid({expectedStock:1,delta:1,stock:0}),false);
  assert.equal(valid({expectedStock:Number.MAX_SAFE_INTEGER,delta:1}),false);
});
test("deplete and replenish stock", () => {
  assert.ok(valid({expectedStock:2,delta:-2}));
  assert.ok(valid({expectedStock:0,delta:5}));
});
test("inventory filters enforce bounded pages and literal search strings", () => {
  assert.deepEqual(inventoryQuery.parse({query:{}}).query,{page:1,status:"all",q:""});
  for (const query of [{page:"0"},{status:"unknown"},{q:["a"]}]) {
    assert.equal(inventoryQuery.safeParse({query}).success,false);
  }
});
