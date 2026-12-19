import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFilters } from "../src/services/catalogueFilters.js";
import { selectionKey } from "../src/services/guestSelections.js";

test("obsolete client fixtures and ambiguous helper paths are gone", () => {
  for (const file of [
    "data/products.js", "data/productDetails.js", "data/categories.js",
    "services/relatedProducts.js", "services/catalogue.js", "services/shopping.js",
  ]) {
    assert.equal(existsSync(new URL("../src/" + file, import.meta.url)), false, file);
  }
});

test("local helpers work without Axios, a database or environment variables", () => {
  const filters = readFilters(new URLSearchParams("color=grey&color=green&minPrice=10&sort=price-asc"));
  assert.deepEqual(filters.colors, ["grey", "green"]);
  assert.equal(filters.minPrice, 10);
  assert.equal(filters.maxPrice, Infinity);
  assert.equal(filters.sort, "price-asc");
  const first = selectionKey({ productId: "prd-001", variantId: "oak" });
  const second = selectionKey({ productId: "prd-001", variantId: "grey" });
  assert.notEqual(first, second);
});
