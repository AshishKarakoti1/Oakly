import test from "node:test";
import assert from "node:assert/strict";
import { buildCatalogue, insertOperation } from "../seeds/catalogue.js";
import { products } from "../seeds/data/products.js";

test("migration resolves all prices and preserves featured order and stock", async () => {
  const { items, groups } = await buildCatalogue();
  assert.equal(groups.length, 7);
  for (const [i, doc] of items.entries()) {
    assert.equal(doc.featuredOrder, i);
    assert.equal(doc.id, products[i].id);
    for (const [j, v] of doc.variants.entries()) {
      const original = products[i].variants[j];
      assert.equal(v.price, original.price ?? products[i].price);
      assert.equal(v.stock, original.stock);
      assert.equal(v.id, original.id);
    }
  }
});

test("seed operations only write on insert using stable public keys", async () => {
  const { items, groups } = await buildCatalogue();
  for (const [docs, key] of [[items, "id"], [groups, "slug"]]) {
    for (const doc of docs) {
      const { updateOne } = insertOperation(doc, key, new Date());
      assert.deepEqual(updateOne.filter, { [key]: doc[key] });
      assert.equal(updateOne.upsert, true);
      assert.deepEqual(Object.keys(updateOne.update), ["$setOnInsert"]);
      assert.ok(!("_id" in updateOne.update.$setOnInsert));
    }
  }
});
