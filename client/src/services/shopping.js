import { products } from "../data/products.js";
import { getVariantPrice } from "./products.js";

// Saved choices must match exactly, even when another finish is available.
export function resolveShoppingItem(item) {
  const product = products.find((entry) => entry.id === item?.productId);
  const variant = product?.variants.find((entry) => entry.id === item.variantId);
  if (!variant) return null;

  return { product, variant, price: getVariantPrice(product, variant) };
}

function normalizeItems(entries, isCart) {
  if (!Array.isArray(entries)) return [];
  const unique = new Map();

  for (const entry of entries) {
    const match = resolveShoppingItem(entry);
    if (!match) continue;

    const { productId, variantId, quantity } = entry;
    const key = JSON.stringify([productId, variantId]);
    const item = { productId, variantId };

    if (isCart) {
      if (!Number.isSafeInteger(quantity) || quantity < 1) continue;
      const previous = unique.get(key)?.quantity ?? 0;
      const { stock } = match.variant;

      // Keep sold-out choices visible. They contribute nothing to the subtotal.
      item.quantity = stock > 0 ? Math.min(previous + quantity, stock) : 1;
    }

    unique.set(key, item);
  }

  return Array.from(unique.values());
}

export function normalizeCart(entries) {
  return normalizeItems(entries, true);
}

export function normalizeWishlist(entries) {
  return normalizeItems(entries, false);
}
