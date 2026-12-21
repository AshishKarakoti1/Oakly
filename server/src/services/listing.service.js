import { withCardPhotos } from "./cardPhotos.js";
import Product from "../models/Product.js";
import AppError from "../utils/AppError.js";

const sorts = {
  featured: {},
  newest: { createdAt: -1 },
  bestsellers: { isBestseller: -1 },
  "price-asc": { startingPrice: 1 },
  "price-desc": { startingPrice: -1 },
};

function searchConditions(query) {
  const terms = query.toLowerCase().replace(/\bwooden\b/g, "wood")
    .replace(/\bgray\b/g, "grey").split(/[\s-]+/).filter(Boolean);
  if (!terms.length) return [];

  const materials = { $reduce: {
    input: "$materials", initialValue: "", in: { $concat: ["$$value", " ", "$$this"] },
  } };
  const text = { $concat: [
    "$name", " ", "$category", " ", "$subcategory", materials,
    " ", "$$v.name", " ", "$$v.colorFamily", " ", { $ifNull: ["$$v.size", ""] },
    " ", { $ifNull: ["$$v.upholstery", ""] },
    { $cond: ["$$v.capacity", { $concat: [" ", { $toString: "$$v.capacity" }, " seater"] }, ""] },
  ] };
  // Treat search terms as literal substrings, even if they start with a dollar sign.
  return [...new Set(terms)].map((term) => ({
    $gte: [{ $indexOfCP: [{ $toLower: text }, { $literal: term }] }, 0],
  }));
}

function matchingVariants(q) {
  const conditions = [
    { $gte: ["$$v.price", q.minPrice] },
    { $lte: ["$$v.price", q.maxPrice] },
    ...searchConditions(q.q),
  ];
  if (q.color.length) conditions.push({ $in: ["$$v.colorFamily", q.color] });
  if (q.inStock) conditions.push({ $gt: ["$$v.stock", 0] });
  return { $filter: { input: "$variants", as: "v", cond: { $and: conditions } } };
}

function toCard({ matches, ...product }) {
  const selected = matches.find((v) => v.stock > 0) ?? matches[0];
  return {
    ...withCardPhotos(product),
    matchingVariantIds: matches.map((v) => v.id),
    initialVariantId: selected.id,
    hasPriceRange: matches.some((v) => v.price !== product.startingPrice),
  };
}

export async function listProducts(q) {
  if (Product.db.readyState !== 1) {
    throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
  }
  const filter = { isActive: true };
  if (q.category) filter.category = q.category;
  if (q.subcategory) filter.subcategory = q.subcategory;
  if (q.material.length) filter.materials = { $in: q.material };

  const { page, limit } = q;
  const [result] = await Product.aggregate([
    { $match: filter },
    // Keep all swatches in variants. Only matches contribute to the price and sort.
    { $set: { matches: matchingVariants(q) } },
    { $match: { "matches.0": { $exists: true } } },
    { $set: { startingPrice: { $min: "$matches.price" } } },
    { $facet: {
      count: [{ $count: "total" }],
      items: [
        { $sort: { ...sorts[q.sort], featuredOrder: 1, id: 1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $project: {
          _id: 0, id: 1, slug: 1, name: 1, category: 1, subcategory: 1,
          materials: 1, rooms: 1, isBestseller: 1, createdAt: 1, description: 1,
          image: 1, "gallery.src": 1, variants: 1, matches: 1, startingPrice: 1,
        } },
      ],
    } },
  ]);

  const total = result.count[0]?.total ?? 0;
  const totalPages = Math.ceil(total / limit);
  return {
    data: result.items.map(toCard),
    meta: { page, limit, total, totalPages, hasNextPage: page < totalPages },
  };
}
