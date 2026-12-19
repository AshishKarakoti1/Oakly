import { reconcileStock, selectionKey } from "../services/guestSelections.js";

export function cartReducer(items, action) {
  const { type, productId, variantId, quantity } = action;
  if (type === "reconcile") {
    const rows = items.map((item) => action.data.get(selectionKey(item)));
    if (rows.some((row) => !row)) return items;
    return reconcileStock(items, rows);
  }
  const current = items.find(
    (item) => item.productId === productId && item.variantId === variantId
  );

  if (type === "remove") {
    return current ? items.filter((item) => item !== current) : items;
  }

  if (type !== "add" && type !== "setQuantity") return items;
  if (type === "setQuantity" && !current) return items;
  if (!Number.isSafeInteger(quantity) || quantity < 1) return items;

  if (!Number.isSafeInteger(action.stock) || action.stock < 1) return items;

  // Check the latest reducer state, including earlier queued additions.
  const next = type === "add" ? (current?.quantity ?? 0) + quantity : quantity;
  if (next > action.stock || next === current?.quantity) return items;

  if (!current) return [...items, { productId, variantId, quantity: next }];
  return items.map((item) =>
    item === current ? { ...item, quantity: next } : item
  );
}

export function getCartSummary(items, resolve) {
  const lines = [];
  let itemCount = 0;
  let subtotal = 0;

  for (const item of items) {
    itemCount += item.quantity;
    const match = resolve(item);
    if (match?.status === "unavailable") {
      lines.push({ ...item, unresolved: true, status: "unavailable" });
      continue;
    }
    if (!match) {
      lines.push({ ...item, unresolved: true });
      subtotal = null;
      continue;
    }

    const available = match.variant.stock >= item.quantity;
    const lineTotal = available ? match.price * item.quantity : 0;
    lines.push({ ...item, ...match, available, lineTotal });
    if (subtotal !== null) subtotal += lineTotal;
  }

  return { lines, itemCount, subtotal };
}
