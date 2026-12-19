import { ApiError, request } from "./client.js";

export async function fetchVariant(variantId, signal) {
  return (await request(`/variants/${encodeURIComponent(variantId)}`, { signal })).data;
}

export function checkResolution(items, rows) {
  const complete = Array.isArray(rows) && rows.length === items.length &&
    items.every(({ productId, variantId }, index) => {
      const row = rows[index];
      if (!row || row.productId !== productId || row.variantId !== variantId) return false;
      if (row.status === "unavailable") return true;
      const { product, variant, price, status } = row;
      return product?.id === productId && product.name && product.slug &&
        variant?.id === variantId && variant.name &&
        Number.isSafeInteger(price) && price > 0 && price === variant.price &&
        Number.isSafeInteger(variant.stock) && variant.stock >= 0 &&
        status === (variant.stock > 0 ? "available" : "sold_out");
    });
  if (!complete) {
    throw new ApiError("Could not verify all saved selections.", "INCOMPLETE_RESOLUTION");
  }
}

export async function resolveSelections(entries, signal) {
  const results = [];
  // Send IDs only. Keep quantities in guest state and respect the API batch limit.
  for (let start = 0; start < entries.length; start += 200) {
    const items = entries.slice(start, start + 200).map(({ productId, variantId }) =>
      ({ productId, variantId })
    );
    const { data } = await request("/variants/resolve", {
      method: "POST", data: { items }, signal,
    });
    checkResolution(items, data);
    results.push(...data);
  }
  return results;
}
