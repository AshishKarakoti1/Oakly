import { resolveShoppingItem } from "../services/shopping.js";

export function wishlistReducer(items, action) {
  const { type, productId, variantId } = action;
  const current = items.find(
    (item) => item.productId === productId && item.variantId === variantId
  );

  if (type === "remove" || (type === "toggle" && current)) {
    return current ? items.filter((item) => item !== current) : items;
  }

  if (type !== "toggle" && type !== "add") return items;
  if (current || !resolveShoppingItem({ productId, variantId })) return items;

  // Sold-out configurations can still be saved.
  return [...items, { productId, variantId }];
}
