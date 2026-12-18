import { formatPrice } from "../../utils/formatPrice.js";

export const colors = ["beige", "black", "brown", "gold", "green", "grey", "orange", "white"];
export const materials = ["ceramic", "cotton", "fabric", "glass", "metal", "wood", "wool"];

export const prices = [
  [0, Infinity, "Any price"],
  [0, 9999, "Under ₹10,000"],
  [10000, 24999, "₹10,000 – ₹24,999"],
  [25000, 49999, "₹25,000 – ₹49,999"],
  [50000, Infinity, "₹50,000 and above"],
];

export function priceLabel(min, max) {
  if (!min) return "Up to " + formatPrice(max);
  if (max === Infinity) return "From " + formatPrice(min);
  return formatPrice(min) + " – " + formatPrice(max);
}

export function clearFilters(params) {
  const next = new URLSearchParams(params);
  for (const key of ["color", "material", "minPrice", "maxPrice", "inStock"]) {
    next.delete(key);
  }
  return next;
}

export function changeFilter(params, key, value, checked) {
  const next = new URLSearchParams(params);
  if (key === "price") {
    const [min, max] = value;
    next.delete("minPrice");
    next.delete("maxPrice");
    if (min > 0) next.set("minPrice", min);
    if (max !== Infinity) next.set("maxPrice", max);
  } else {
    next.delete(key, value);
    if (checked) next.append(key, value);
  }
  return next;
}

export function activeFilters(filters) {
  const { colors, materials, minPrice, maxPrice, inStock } = filters;
  const items = [];
  if (minPrice || maxPrice !== Infinity) {
    items.push(["price", [0, Infinity], priceLabel(minPrice, maxPrice)]);
  }
  for (const color of new Set(colors)) items.push(["color", color, color]);
  for (const material of new Set(materials)) items.push(["material", material, material]);
  if (inStock) items.push(["inStock", "true", "In stock"]);
  return items;
}
