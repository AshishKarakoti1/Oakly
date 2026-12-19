import { ApiError, request } from "./client.js";

// Translate readFilters() output without changing the browser URL.
export function listingParams({ category, subcategory, filters = {}, page, limit } = {}) {
  const params = new URLSearchParams();
  const { query, colors = [], materials = [], minPrice, maxPrice, inStock, sort } = filters;
  const fields = { category, subcategory, q: query, minPrice, maxPrice, sort, page, limit };
  for (const [key, value] of Object.entries(fields)) {
    if (value != null && value !== "" && value !== Infinity) params.set(key, String(value));
  }
  for (const color of colors) params.append("color", color);
  for (const material of materials) params.append("material", material);
  if (inStock) params.set("inStock", "true");
  return params;
}

export async function fetchProducts(options, signal) {
  const { data, meta } = await request("/products", { params: options instanceof URLSearchParams ? options : listingParams(options), signal });
  if (!Array.isArray(data) || !Number.isSafeInteger(meta?.total) || meta.total < 0 ||
      !data.every((p) => p?.id && p.slug && Array.isArray(p.variants) &&
        p.variants.some((v) => v.id === p.initialVariantId))) {
    throw new ApiError("Incomplete catalogue response.", "INVALID_RESPONSE");
  }
  return { data, meta };
}

export async function fetchCategories(signal) {
  const { data } = await request("/categories", { signal });
  if (!Array.isArray(data) || !data.every((c) => c?.slug && Array.isArray(c.subcategories))) {
    throw new ApiError("Invalid categories.", "INVALID_RESPONSE");
  }
  return data;
}

function validCard(product) {
  return product?.id && product.name && product.slug && product.category &&
    Array.isArray(product.variants) && product.variants.length > 0 &&
    product.variants.every((v) => v?.id && v.name &&
      Number.isSafeInteger(v.price) && v.price > 0 &&
      Number.isSafeInteger(v.stock) && v.stock >= 0);
}

export async function fetchProduct(slug, signal) {
  const { data } = await request(`/products/${encodeURIComponent(slug)}`, { signal });
  if (!validCard(data) || data.slug !== slug || !data.dimensions || !data.delivery ||
      !Array.isArray(data.gallery) || !data.gallery.length || !data.gallery.every((v) => v?.id) ||
      !Array.isArray(data.specifications) || !data.specifications.every((s) => s?.label) ||
      !Array.isArray(data.materialDetails) || !Array.isArray(data.careInstructions)) {
    throw new ApiError("Incomplete product details.", "INVALID_RESPONSE");
  }
  return data;
}

export async function fetchRelatedProducts(slug, signal) {
  const { data } = await request(`/products/${encodeURIComponent(slug)}/related`, { signal });
  if (!Array.isArray(data) || !data.every(validCard)) {
    throw new ApiError("Invalid related products.", "INVALID_RESPONSE");
  }
  return data;
}

// Explicit limits request a preview. Full grids retain continuous browsing.
export async function fetchListing(key, signal) {
  const params = new URLSearchParams(key);
  const preview = params.has("limit");
  if (!preview) params.set("limit", "48");
  const first = await fetchProducts(params, signal);
  if (preview) return first;
  const rows = [...first.data];
  for (let page = 2; page <= Math.ceil(first.meta.total / 48); page++) {
    params.set("page", String(page));
    const next = await fetchProducts(params, signal);
    rows.push(...next.data);
  }
  if (rows.length !== first.meta.total || new Set(rows.map((p) => p.id)).size !== rows.length) {
    throw new ApiError("Catalogue changed while loading.", "INVALID_RESPONSE");
  }
  return { data: rows, meta: first.meta };
}
