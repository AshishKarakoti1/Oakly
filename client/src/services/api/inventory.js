import { ApiError, request } from "./client.js";

const id = value => typeof value === "string" && value.length <= 120 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const count = n => Number.isSafeInteger(n) && n >= 0;

export function stockQuery(input) {
  const source = new URLSearchParams(input);
  const result = new URLSearchParams();
  const q = source.get("q")?.trim().slice(0,100);
  if (q) result.set("q",q);
  const status = source.get("status");
  if (["low","out","available"].includes(status)) result.set("status",status);
  const page = source.get("page");
  if (page !== "1" && /^[1-9]\d{0,4}$/.test(page)) result.set("page",page);
  return result;
}

export function stockPage(input,page) {
  const params = stockQuery(input);
  params.set("page",String(page));
  const query = stockQuery(params).toString();
  return "/admin/inventory" + (query ? "?" + query : "");
}

export async function loadStock(key,signal) {
  const { data } = await request("/admin/inventory", {
    withCredentials:true, params:stockQuery(key), signal,
  });
  if (!count(data?.total) || !count(data.page) || !data.page || data.limit !== 12 ||
      data.totalPages !== Math.ceil(data.total/data.limit) || !count(data.threshold) ||
      !Array.isArray(data.items) || !data.items.every(row => id(row?.id) && count(row.stock) &&
        typeof row.name === "string" && typeof row.variant === "string" &&
        (row.size == null || typeof row.size === "string") && /^#[a-f0-9]{6}$/i.test(row.color))) {
    throw new ApiError("Invalid inventory response.", "INVALID_RESPONSE");
  }
  return data;
}

export function resultingStock(stock,delta) {
  return count(stock) && Number.isSafeInteger(delta) && delta !== 0 && Math.abs(delta) <= 1000000 &&
    count(stock + delta) ? stock + delta : null;
}

export async function adjustStock(item,delta) {
  const stock = resultingStock(item.stock,delta);
  if (!id(item.id) || stock === null) throw new ApiError("Invalid adjustment.","INVALID_ADJUSTMENT");
  const { data } = await request("/admin/inventory/" + item.id, {
    method:"PATCH", withCredentials:true,
    headers:{ "Content-Type":"application/json", "X-Oakly-Request":"1" },
    data:{ expectedStock:item.stock, delta },
  });
  if (data.id !== item.id || data.stock !== stock) {
    throw new ApiError("Check the latest quantity.","INVALID_RESPONSE");
  }
  return stock;
}
