import assert from "node:assert/strict";
import test from "node:test";
import { productListing } from "../src/validators/product.validator.js";

test("listing defaults preserve featured order and pagination", () => {
  const { query } = productListing.parse({ query: {} });
  assert.equal(query.sort, "featured");
  assert.equal(query.page, 1);
  assert.equal(query.limit, 12);
  assert.equal(query.inStock, false);
});

test("filters normalize repeated keys and keep zero prices", () => {
  const { query } = productListing.parse({ query: {
    color: ["green", "green", "grey"], material: "wood", inStock: "true", maxPrice: "0",
  } });
  assert.deepEqual(query.color, ["green", "grey"]);
  assert.deepEqual(query.material, ["wood"]);
  assert.equal(query.inStock, true);
  assert.equal(query.maxPrice, 0);
});
