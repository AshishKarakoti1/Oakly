const CART_KEY = "oakly:cart:v1";
const WISHLIST_KEY = "oakly:wishlist:v1";

function readItems(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}

function writeItems(key, items) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    // A blocked or full storage area should not interrupt in-memory shopping.
    return false;
  }
}

export function loadCart() {
  return normalizeCart(readItems(CART_KEY));
}

export function saveCart(items) {
  return writeItems(CART_KEY, normalizeCart(items));
}

export function loadWishlist() {
  return normalizeWishlist(readItems(WISHLIST_KEY));
}

export function saveWishlist(items) {
  return writeItems(WISHLIST_KEY, normalizeWishlist(items));
}

function validId(value) {
  return typeof value === "string" && value.length <= 120 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

// Validate the saved shape only. A missing catalogue entry is not a removal.
function normalizeItems(entries, isCart) {
  if (!Array.isArray(entries)) return [];
  const unique = new Map();
  for (const entry of entries) {
    if (!validId(entry?.productId) || !validId(entry?.variantId)) continue;
    const { productId, variantId, quantity } = entry;
    const key = JSON.stringify([productId, variantId]);
    const item = { productId, variantId };
    if (isCart) {
      if (!Number.isSafeInteger(quantity) || quantity < 1) continue;
      const total = (unique.get(key)?.quantity ?? 0) + quantity;
      if (!Number.isSafeInteger(total)) continue;
      item.quantity = total;
    }
    unique.set(key, item);
  }
  return Array.from(unique.values());
}

function normalizeCart(entries) {
  return normalizeItems(entries, true);
}

function normalizeWishlist(entries) {
  return normalizeItems(entries, false);
}
