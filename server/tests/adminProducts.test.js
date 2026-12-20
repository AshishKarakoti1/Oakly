import test from "node:test";
import assert from "node:assert/strict";
import { buildCatalogue } from "../seeds/catalogue.js";
import { create, edit, browse, visibility } from "../src/validators/adminProducts.js";

test("every seed product fits admin creation fields", async () => {
  const { items } = await buildCatalogue();
  for (const item of items) {
    const body = item.toObject();
    for (const key of ["_id","id","isActive","createdAt","gallery"]) delete body[key];
    body.variants.forEach(v => delete v.image);
    create.parse({ body });
  }
});
test("edits reject protected fields, stock and missing versions", () => {
  const params = { id: "prd-001" };
  for (const body of [{ name: "X" }, {version:0}, ...["id","slug","isActive","stock","gallery","$set"]
    .map(key => ({ version: 0, [key]: true })), {version:0, variants:[
      {id:"chair", name:"Oak", price:40, color:"#ffffff", colorFamily:"white", stock:8}
    ]}]) assert.equal(edit.safeParse({params, body}).success, false);
  visibility.parse({params, body:{version:1, isActive:false}});
});
test("product listing bounds pagination and filters", () => {
  for (const query of [{page:"0"},{limit:"49"},{q:["bad"]},{status:"deleted"}]) {
    assert.equal(browse.safeParse({query}).success, false);
  }
});
