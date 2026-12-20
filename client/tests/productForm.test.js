import { test } from "node:test";
import assert from "node:assert/strict";
import { draftFor, productBody } from "../src/utils/productForm.js";
import { safeReturnTo } from "../src/routes/authNavigation.js";

const product = {
  name:"Chair",slug:"chair",version:7,description:"Chair",details:"Oak",assembly:"None",
  category:"chairs",subcategory:"office",materials:["wood"],rooms:["office"],
  careInstructions:["Dust","Wipe"],materialDetails:["Oak"],specifications:[{label:"Seat",value:"45 cm"}],
  dimensions:{width:40,depth:50,height:80},delivery:{minDays:2,maxDays:5},featuredOrder:1,
  variants:[{id:"chair-oak",name:"Oak",color:"#aa5522",colorFamily:"brown",price:2000,stock:5,image:null}],
};
test("create includes opening quantity and excludes server fields", () => {
  const body = productBody(draftFor(product));
  assert.equal(body.slug,"chair");
  assert.equal(body.variants[0].stock,5);
  assert.equal("image" in body.variants[0],false);
  assert.equal("version" in body,false);
});
test("editing keeps version, excludes slug and stock and separates new options", () => {
  const draft = draftFor(product);
  draft.variants = [...draft.variants,{...draft.variants[0],id:"chair-black",stock:"3"}];
  const body = productBody(draft,product);
  assert.equal(body.version,7);
  assert.equal("slug" in body,false);
  assert.equal("stock" in body.variants[0],false);
  assert.equal(body.addVariants[0].stock,3);
  assert.deepEqual(body.careInstructions,product.careInstructions);
});
test("invalid delivery, repeated options, duplicate materials and incomplete measurements fail", () => {
  for (const change of [{delivery:{minDays:5,maxDays:1}}, {variants:[...product.variants,...product.variants]},
    {materials:"oak, oak"}, {dimensions:{width:45}}]) {
    assert.throws(() => productBody({...draftFor(product),...change},product));
  }
});
test("only known editor paths survive login", () => {
  for (const path of ["/admin/products/new","/admin/products/prd-001/edit?page=2"]) assert.equal(safeReturnTo(path),path);
  assert.equal(safeReturnTo("/admin/products/../edit"),"/account");
});
