import { withCardPhotos } from "./cardPhotos.js";
import Product from "../models/Product.js";
import AppError from "../utils/AppError.js";

// A failed query must reach the error handler, never become an empty result.
async function lookup(ids, session) {
  if (Product.db.readyState !== 1) {
    throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
  }
  const requested = new Set(ids);
  const query = Product.find({
    isActive: true, "variants.id": { $in: [...requested] },
  }).select("id name slug variants image gallery.src -_id");
  if (session) query.session(session);
  const products = await query.lean();

  const matches = new Map();
  for (const { variants, ...product } of products.map(withCardPhotos)) {
    for (const variant of variants) {
      if (!requested.has(variant.id)) continue;
      matches.set(variant.id, {
        productId: product.id,
        variantId: variant.id,
        status: variant.stock > 0 ? "available" : "sold_out",
        product,
        variant,
        price: variant.price,
      });
    }
  }
  return matches;
}

export async function findVariant(variantId) {
  const matches = await lookup([variantId]);
  const match = matches.get(variantId);
  if (!match) throw new AppError(404, "VARIANT_NOT_FOUND", "Variant not found.");
  return match;
}

export async function resolveItems(items, { rejectMismatch = false, session } = {}) {
  const matches = await lookup(items.map((item) => item.variantId), session);
  // Preserve input order and duplicates. Never substitute a different configuration.
  return items.map(({ productId, variantId }) => {
    const match = matches.get(variantId);
    if (rejectMismatch && match && match.productId !== productId) {
      throw new AppError(400, "INVALID_CONFIGURATION", "Variant does not belong to this product.");
    }
    return match?.productId === productId
      ? match
      : { productId, variantId, status: "unavailable" };
  });
}
