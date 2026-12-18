import { products } from "../data/products.js";

export function getRelatedProducts(product) {
  const sameSubcategory = [];
  const sameCategory = [];
  const sameRoom = [];
  const seen = new Set([product.id]);

  for (const item of products) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);

    if (item.category === product.category) {
      if (item.subcategory === product.subcategory) {
        sameSubcategory.push(item);
      } else {
        sameCategory.push(item);
      }
    } else if (item.rooms.some((room) => product.rooms.includes(room))) {
      sameRoom.push(item);
    }
  }

  // Keep relevance order within each availability group.
  const available = [];
  const soldOut = [];
  for (const item of [...sameSubcategory, ...sameCategory, ...sameRoom]) {
    if (item.variants.some((variant) => variant.stock > 0)) {
      available.push(item);
    } else if (item.variants.length) {
      soldOut.push(item);
    }
  }

  return [...available, ...soldOut].slice(0, 4);
}
