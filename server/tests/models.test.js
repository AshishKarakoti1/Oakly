import test from "node:test";
import assert from "node:assert/strict";
import Product from "../src/models/Product.js";
import Category from "../src/models/Category.js";
import { products } from "../seeds/data/products.js";
import { categories } from "../seeds/data/categories.js";
import { productDetails } from "../seeds/data/productDetails.js";

// Offline compatibility fixtures. No MongoDB connection or writes.
function fixture({ price, ...product } = products[0], featuredOrder = 0) {
  return new Product({
    ...product,
    ...productDetails[product.id],
    featuredOrder,
    variants: product.variants.map((v) => ({ ...v, price: v.price ?? price })),
  });
}

test("catalogue data fits the schemas and preserves public IDs and prices", async () => {
  const groups = new Map();
  for (const [displayOrder, category] of categories.entries()) {
    const doc = new Category({ ...category, displayOrder });
    await doc.validate();
    for (const sub of doc.subcategories) {
      assert.ok(!groups.has(sub.slug));
      groups.set(sub.slug, doc.slug);
    }
  }
  const ids = new Set();
  const slugs = new Set();
  const variants = new Set();
  for (const [index, product] of products.entries()) {
    const doc = fixture(product, index);
    await doc.validate();
    assert.equal(doc.id, product.id);
    assert.equal(doc.slug, product.slug);
    assert.equal(doc.createdAt.toISOString(), product.createdAt);
    assert.equal(groups.get(doc.subcategory), doc.category);
    assert.ok(!ids.has(doc.id) && !slugs.has(doc.slug));
    ids.add(doc.id);
    slugs.add(doc.slug);
    for (const [i, variant] of doc.variants.entries()) {
      const source = product.variants[i];
      assert.equal(variant.id, source.id);
      assert.equal(variant.price, source.price ?? product.price);
      assert.equal(variant.stock, source.stock);
      assert.equal(variant.image, source.image);
      assert.equal(variant._id, undefined);
      assert.ok(!variants.has(variant.id));
      variants.add(variant.id);
    }
  }
  assert.deepEqual([categories.length, groups.size, ids.size, variants.size], [7, 25, 36, 105]);
});

test("rejects duplicate variant IDs within a product", async () => {
  const doc = fixture();
  doc.variants.push(doc.variants[0].toObject());
  await assert.rejects(doc.validate(), (err) => Boolean(err.errors.variants));
});

test("rejects negative stock, fractional prices and reversed delivery windows", async () => {
  const doc = fixture();
  doc.variants[0].stock = -1;
  doc.variants[0].price = 123.45;
  doc.delivery.maxDays = doc.delivery.minDays - 1;
  await assert.rejects(doc.validate(), (err) => {
    for (const key of ["variants.0.stock", "variants.0.price", "delivery.maxDays"]) {
      assert.ok(err.errors[key], key);
    }
    return true;
  });
});

test("rejects a repeated subcategory within one category", async () => {
  const doc = new Category({ ...categories[0], displayOrder: 0 });
  doc.subcategories.push(doc.subcategories[0].toObject());
  await assert.rejects(doc.validate(), (err) => Boolean(err.errors.subcategories));
});
