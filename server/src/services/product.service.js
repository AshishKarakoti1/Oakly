import { withCardPhotos } from "./cardPhotos.js";
import Product from "../models/Product.js";
import AppError from "../utils/AppError.js";

export async function findProductBySlug(slug) {
  if (Product.db.readyState !== 1) {
    throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
  }
  const product = await Product.findOne({ slug, isActive: true })
    .select("id slug name category subcategory description details materials rooms " +
      "materialDetails careInstructions assembly delivery dimensions specifications " +
      "image gallery.src variants isBestseller createdAt -_id")
    .lean();

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }

  // Keep the full palette. The storefront resolves ?variant= against these IDs.
  const prices = product.variants.map((variant) => variant.price);
  return {
    ...withCardPhotos(product),
    startingPrice: Math.min(...prices),
    hasPriceRange: new Set(prices).size > 1,
  };
}
