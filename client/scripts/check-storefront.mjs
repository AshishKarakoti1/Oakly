import assert from "node:assert/strict";
import { readFilters } from "../src/services/catalogueFilters.js";
import { fetchListing, listingParams, fetchCategories } from "../src/services/api/catalogue.js";
import { isCanceled } from "../src/services/api/client.js";

function load(search, options = {}, signal) {
  const filters = readFilters(new URLSearchParams(search));
  return fetchListing(listingParams({ filters, ...options }).toString(), signal);
}

const groups = await fetchCategories();
assert.equal(groups.length, 7);
const all = await load("");
assert.equal(all.data.length, 36);
assert.equal(all.data.length, all.meta.total);
const best = await load("sort=bestsellers", { limit: 4 });
assert.equal(best.data.length, 4);
assert.ok(best.data.every((p) => p.isBestseller));
console.log("Verified homepage categories, four bestsellers and full Shop All grid.");

const sub = await load("", { category: "sofas", subcategory: "three-seater-sofas" });
assert.ok(sub.data.some((p) => p.slug === "forma-sofa"));
const query = "color=grey&color=beige&inStock=true&sort=price-asc";
const filtered = await load(query);
const preview = await load(query, { limit: 1 });
assert.equal(preview.meta.total, filtered.data.length);
assert.equal(preview.data.length, 1);
filtered.data.forEach((p, index) => {
  const selected = p.variants.find((v) => v.id === p.initialVariantId);
  assert.ok(selected.stock > 0 && ["grey", "beige"].includes(selected.colorFamily));
  if (index) assert.ok(filtered.data[index - 1].startingPrice <= p.startingPrice);
});
console.log("Verified subcategory, stock, colours, ordering and filter preview counts.");

const search = await load("q=wooden", { limit: 6 });
const full = await load("q=wood");
assert.ok(full.data.length > 6);
assert.deepEqual(search.data, full.data.slice(0, 6));
assert.equal(search.meta.total, full.data.length);
assert.equal((await load("q=zzzzzznomatch")).data.length, 0);
const controller = new AbortController();
const pending = load("q=sofa", {}, controller.signal);
controller.abort();
await assert.rejects(pending, isCanceled);
console.log("Verified search suggestions, totals, empty results and cancellation.");
