export function selectionKey({ productId, variantId }) {
  return JSON.stringify([productId, variantId]);
}

// Only a complete, ordered response may reduce quantities. Never remove a line.
export function reconcileStock(items, rows) {
  if (rows.length !== items.length || items.some((item, i) => {
    const row = rows[i];
    if (!row || selectionKey(item) !== selectionKey(row)) return true;
    if (row.status === "unavailable") return false;
    const stock = row.variant?.stock;
    return !Number.isSafeInteger(stock) || stock < 0 ||
      row.status !== (stock === 0 ? "sold_out" : "available");
  })) return items;
  let changed = false;
  const next = items.map((item, index) => {
    const row = rows[index];
    if (row.status === "unavailable") return item;
    const quantity = Math.min(item.quantity, row.variant.stock || 1);
    if (quantity === item.quantity) return item;
    changed = true;
    return { ...item, quantity };
  });
  return changed ? next : items;
}
