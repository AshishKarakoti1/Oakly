import { ApiError, request } from "./client.js";

const slug = value => typeof value === "string" && value.length <= 120 &&
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const count = n => Number.isSafeInteger(n) && n >= 0;

export function productQuery(input) {
  const params = new URLSearchParams(input);
  const clean = new URLSearchParams();
  const q = params.get("q")?.trim().slice(0, 100);
  if (q) clean.set("q", q);
  if (slug(params.get("category"))) clean.set("category", params.get("category"));
  if (["active", "archived"].includes(params.get("status"))) clean.set("status", params.get("status"));
  const page = params.get("page");
  if (/^[1-9]\d{0,4}$/.test(page) && page !== "1") clean.set("page", page);
  return clean;
}

export function readProducts(data) {
  if (!count(data?.total) || !count(data.page) || !data.page || data.limit !== 12 ||
      data.totalPages !== Math.ceil(data.total / 12) || !Array.isArray(data.items) ||
      data.items.length !== Math.min(12, Math.max(0, data.total - (data.page - 1) * 12)) ||
      !data.items.every(p => slug(p?.id) && slug(p.slug) && slug(p.category) &&
        typeof p.name === "string" && p.name.trim() && typeof p.isActive === "boolean" &&
        [p.version,p.variantCount,p.stock,p.minPrice,p.maxPrice].every(count) &&
        p.variantCount > 0 && p.minPrice > 0 && p.maxPrice >= p.minPrice)) {
    throw new ApiError("Invalid product list.", "INVALID_RESPONSE");
  }
  return data;
}

export async function loadProducts(key, signal) {
  const params = productQuery(key);
  params.set("limit", "12");
  const { data } = await request("/admin/products", { params, signal, withCredentials: true });
  return readProducts(data);
}

export async function changeVisibility({ id, version, isActive }) {
  if (!slug(id) || !count(version) || typeof isActive !== "boolean") {
    throw new ApiError("Invalid product.", "INVALID_PRODUCT");
  }
  const { data } = await request("/admin/products/" + id + "/visibility", {
    method: "PATCH", withCredentials: true,
    headers: { "X-Oakly-Request": "1", "Content-Type": "application/json" },
    data: { version, isActive: !isActive },
  });
  if (data.id !== id || data.isActive !== !isActive || data.version !== version + 1) {
    throw new ApiError("Could not confirm the change.", "INVALID_RESPONSE");
  }
}

export function productsPage(params, page) {
  const next = new URLSearchParams(params);
  next.set("page", String(page));
  const query = productQuery(next).toString();
  return "/admin/products" + (query ? "?" + query : "");
}

export function pageCorrection(params, data) {
  const last = Math.max(1, data.totalPages);
  return data.page > last ? productsPage(params, last) : null;
}

function productPath(id) {
  if (!slug(id)) throw new ApiError("Invalid product ID.", "INVALID_PRODUCT");
  return "/admin/products/" + id;
}

export async function loadProduct(id, signal) {
  const { data } = await request(productPath(id), { signal, withCredentials:true });
  if (data.id !== id || !count(data.version) || !data.variants?.length) {
    throw new ApiError("Invalid product response.", "INVALID_RESPONSE");
  }
  return data;
}

export async function saveProduct(id, body) {
  const { data } = await request(id ? productPath(id) : "/admin/products", {
    method: id ? "PATCH" : "POST", withCredentials:true, data:body,
    headers: { "Content-Type":"application/json", "X-Oakly-Request":"1" },
  });
  if (!slug(data.id) || (id && data.id !== id)) {
    throw new ApiError("Check the product list before retrying.", "INVALID_RESPONSE");
  }
  return data;
}

export async function uploadPhotos(id, files) {
  const body = new FormData();
  for (const file of files) body.append("images", file);
  const { data } = await request(productPath(id) + "/images", {
    method: "POST", data: body, withCredentials: true, timeout: 120000,
    headers: { "X-Oakly-Request": "1" },
  });
  return data;
}

export async function removePhoto(id, viewId, version) {
  if (!slug(viewId) || !count(version)) throw new Error("Invalid photo selection.");
  const { data } = await request(productPath(id) + "/images/" + viewId, {
    method: "DELETE", data: { version }, withCredentials: true,
    headers: { "X-Oakly-Request": "1", "Content-Type": "application/json" },
  });
  return data;
}
