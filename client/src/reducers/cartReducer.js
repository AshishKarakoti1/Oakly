import { resolveShoppingItem } from "../services/shopping.js";

export function cartReducer(items, action) {
  const { type, productId, variantId, quantity } = action;
  const current = items.find(
    (item) => item.productId === productId && item.variantId === variantId
  );

  if (type === "remove") {
    return current ? items.filter((item) => item !== current) : items;
  }

  if (type !== "add" && type !== "setQuantity") return items;
  if (type === "setQuantity" && !current) return items;
  if (!Number.isSafeInteger(quantity) || quantity < 1) return items;

  const match = resolveShoppingItem({ productId, variantId });
  if (!match) return items;

  // Check the latest reducer state, including earlier queued additions.
  const next = type === "add" ? (current?.quantity ?? 0) + quantity : quantity;
  if (next > match.variant.stock || next === current?.quantity) return items;

  if (!current) return [...items, { productId, variantId, quantity: next }];
  return items.map((item) =>
    item === current ? { ...item, quantity: next } : item
  );
}

export function getCartSummary(items) {
  const lines = [];
  let itemCount = 0;
  let subtotal = 0;

  for (const item of items) {
    const match = resolveShoppingItem(item);
    if (!match) continue;

    const available = match.variant.stock >= item.quantity;
    const lineTotal = available ? match.price * item.quantity : 0;
    lines.push({ ...item, ...match, available, lineTotal });
    itemCount += item.quantity;
    subtotal += lineTotal;
  }

  return { lines, itemCount, subtotal };
}
