import { withCardPhotos } from "./cardPhotos.js";
import Product from "../models/Product.js";
import { findProductBySlug } from "./product.service.js";

export async function relatedProducts(slug) {
  const source = await findProductBySlug(slug);
  const products = await Product.aggregate([
    { $match: {
      isActive: true,
      id: { $ne: source.id },
      "variants.0": { $exists: true },
      $or: [{ category: source.category }, { rooms: { $in: source.rooms } }],
    } },
    { $set: {
      available: { $gt: [{ $max: "$variants.stock" }, 0] },
      sameCategory: { $eq: ["$category", source.category] },
      sameSubcategory: { $eq: ["$subcategory", source.subcategory] },
      startingPrice: { $min: "$variants.price" },
      hasPriceRange: { $gt: [{ $max: "$variants.price" }, { $min: "$variants.price" }] },
    } },
    // In each availability group prefer subcategory, then category, then shared room.
    { $sort: { available: -1, sameCategory: -1, sameSubcategory: -1, featuredOrder: 1, id: 1 } },
    { $limit: 4 },
    { $project: {
      _id: 0, id: 1, name: 1, slug: 1, category: 1, subcategory: 1,
      image: 1, "gallery.src": 1, variants: 1, startingPrice: 1, hasPriceRange: 1, isBestseller: 1,
    } },
  ]);
  return products.map(withCardPhotos);
}
