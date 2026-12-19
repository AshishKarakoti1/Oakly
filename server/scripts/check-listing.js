import assert from "node:assert/strict";

const base = "http://127.0.0.1:" + (process.env.PORT || 5000) + "/api/v1/products";
async function get(query = "", status = 200) {
  const res = await fetch(base + "?" + query, { signal: AbortSignal.timeout(15000) });
  assert.equal(res.status, status, query + " returned " + res.status);
  return res.json();
}

const first = await get();
assert.equal(first.meta.total, 36);
assert.equal(first.meta.totalPages, 3);
assert.equal(first.data.length, 12);
const all = (await get("limit=48")).data;
const ids = (rows) => rows.map((p) => p.id);
const pages = [...first.data, ...(await get("page=2")).data, ...(await get("page=3")).data];
assert.deepEqual(ids(pages), ids(all));
assert.equal(new Set(ids(pages)).size, 36);
assert.equal((await get("page=4")).data.length, 0);
console.log("Verified 36 unique products across three pages.");

for (const query of ["color=grey&color=beige&inStock=true", "material=wood&material=metal",
  "minPrice=10000&maxPrice=49999", "category=sofas", "subcategory=three-seater-sofas"]) {
  const params = new URLSearchParams(query);
  const colors = params.getAll("color");
  const materials = params.getAll("material");
  const expected = [];
  const { data } = await get(query + "&limit=48&sort=price-asc");
  for (const p of all) {
    if (["category", "subcategory"].some((k) => params.has(k) && p[k] !== params.get(k))) continue;
    if (materials.length && !p.materials.some((m) => materials.includes(m))) continue;
    const matches = p.variants.filter((v) =>
      (!colors.length || colors.includes(v.colorFamily)) &&
      (!params.has("inStock") || v.stock > 0) &&
      v.price >= Number(params.get("minPrice")) && v.price <= Number(params.get("maxPrice") ?? Infinity));
    if (!matches.length) continue;
    const card = data.find((item) => item.id === p.id);
    assert.deepEqual(card.matchingVariantIds, ids(matches));
    assert.equal(card.initialVariantId, (matches.find((v) => v.stock > 0) ?? matches[0]).id);
    assert.equal(card.startingPrice, Math.min(...matches.map((v) => v.price)));
    assert.deepEqual(card.variants, p.variants);
    expected.push(card);
  }
  expected.sort((a, b) => a.startingPrice - b.startingPrice);
  assert.deepEqual(ids(data), ids(expected));
}
console.log("Verified filters, matching variants, swatches and price sorting.");
assert.deepEqual((await get("q=gray")).data, (await get("q=grey")).data);
assert.deepEqual((await get("q=wooden")).data, (await get("q=wood")).data);
assert.ok((await get("q=forma+sofa")).data.some((p) => p.slug === "forma-sofa"));
assert.equal((await get("q=zzzzzznomatch")).meta.total, 0);
assert.equal((await get("limit=49", 400)).error.code, "VALIDATION_ERROR");
console.log("Verified search, empty results and invalid requests.");
