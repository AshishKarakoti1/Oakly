import { products } from "../data/products.js";

import { getPriceRange, getVariantPrice, describeVariant } from "./products.js";

const sorters = {
  newest: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  bestsellers: (a, b) => Number(b.isBestseller) - Number(a.isBestseller),
  "price-asc": (a, b) => a.startingPrice - b.startingPrice,
  "price-desc": (a, b) => b.startingPrice - a.startingPrice,
};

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
    sort: Object.hasOwn(sorters, sort) ? sort : "featured",
  };
}

export function getCatalogue({ category, subcategory, filters }) {
  const { colors, materials, minPrice, maxPrice, inStock, sort } = filters;
  const results = [];
  const terms = (filters.query ?? "").toLowerCase()
    .replace(/\bwooden\b/g, "wood")
    .replace(/\bgray\b/g, "grey")
    .split(/[\s-]+/).filter(Boolean);

  for (const product of products) {
    if (category && product.category !== category) continue;
    if (subcategory && product.subcategory !== subcategory) continue;
    if (materials.length && !product.materials.some((m) => materials.includes(m))) {
      continue;
    }

    const text = [product.name, product.category, product.subcategory, ...product.materials]
      .join(" ").toLowerCase().replaceAll("-", " ");
    const finishTerms = terms.filter((term) => !text.includes(term));

    // Search, colour and stock must all match the same configuration.
    const matches = product.variants.filter(
      (variant) =>
        getVariantPrice(product, variant) >= minPrice &&
        getVariantPrice(product, variant) <= maxPrice &&
        (!colors.length || colors.includes(variant.colorFamily)) &&
        (!inStock || variant.stock > 0) &&
        finishTerms.every((term) =>
          [describeVariant(variant), variant.colorFamily].join(' ').toLowerCase().includes(term)
        )
    );

    if (!matches.length) continue;

    const selected = matches.find((variant) => variant.stock > 0) ?? matches[0];
    results.push({
      ...product,
      ...getPriceRange(product, matches),
      matchingVariantIds: matches.map((variant) => variant.id),
      initialVariantId: selected.id,
    });
  }

  if (Object.hasOwn(sorters, sort)) {
    results.sort(sorters[sort]);
  }

  return results;
}