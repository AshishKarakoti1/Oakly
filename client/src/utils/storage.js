import { normalizeCart, normalizeWishlist } from "../services/shopping.js";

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
