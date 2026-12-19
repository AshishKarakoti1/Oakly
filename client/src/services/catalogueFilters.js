const sorts = new Set(["newest", "bestsellers", "price-asc", "price-desc"]);

function readPrice(value, fallback) {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value))
    ? Number(value)
    : fallback;
}

export function readFilters(params) {
  const sort = params.get("sort");

  return {
    query: params.get("q")?.trim() ?? "",
    colors: params.getAll("color").filter(Boolean),
    materials: params.getAll("material").filter(Boolean),
    minPrice: readPrice(params.get("minPrice"), 0),
    maxPrice: readPrice(params.get("maxPrice"), Infinity),
    inStock: params.get("inStock") === "true",
    sort: sorts.has(sort) ? sort : "featured",
  };
}

