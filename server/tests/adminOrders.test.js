import test from "node:test";
import assert from "node:assert/strict";
import { nextPayment } from "../src/services/adminOrders.js";
import { browseOrders, changeStatus } from "../src/validators/adminOrders.js";

test("every allowed fulfilment step and terminal state for both payment methods", () => {
  const states = ["placed","processing","shipped","delivered","cancelled"];
  for (const paymentMethod of ["cod","simulated"]) {
    const cod = paymentMethod === "cod";
    for (const [i,status] of states.entries()) {
      for (const [j,next] of states.entries()) {
        const run = () => nextPayment({paymentMethod,status,paymentStatus:cod?"pending":"paid"},next);
        if (i<2 && j===4) assert.equal(run(),cod?"voided":"refunded");
        else if (i<3 && j===i+1) assert.equal(run(),cod && j<3?"pending":"paid");
        else assert.throws(run,{code:"INVALID_TRANSITION"});
      }
    }
  }
});
test("reject unexpected payment state", () => {
  assert.throws(() => nextPayment({status:"placed",paymentMethod:"simulated",paymentStatus:"pending"},"cancelled"),
    {code:"PAYMENT_CONFLICT"});
});
test("status input rejects attempts to change snapshots, payments or skip expected state", () => {
  const params = {orderId:"a".repeat(24)};
  const body = {expectedStatus:"placed",status:"cancelled"};
  changeStatus.parse({params,body});
  for (const patch of [{paymentStatus:"paid"},{items:[]},{total:1},{expectedStatus:undefined},{status:"unknown"}]) {
    assert.equal(changeStatus.safeParse({params,body:{...body,...patch}}).success,false);
  }
});
test("order filters are bounded and strict", () => {
  for (const query of [{page:"0"},{limit:"21"},{q:["x"]},{status:"bad"},{userId:"x"}]) {
    assert.equal(browseOrders.safeParse({query}).success,false);
  }
});
