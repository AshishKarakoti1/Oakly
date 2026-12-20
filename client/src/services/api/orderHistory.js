import { request, ApiError } from "./client.js";
import { validOrderId } from "./orders.js";

export function orderPage(value) {
  return /^[1-9][0-9]{0,6}$/.test(value) && Number(value) <= 1000000 ? Number(value) : 1;
}

export function historyPath(page) {
  return page > 1 ? "/account/orders?page=" + page : "/account/orders";
}

export function parseHistory({ data, meta }, page) {
  if (!Array.isArray(data) || meta?.page !== page || meta.limit !== 10 ||
      !Number.isSafeInteger(meta.total) || meta.total < 0 ||
      meta.totalPages !== Math.ceil(meta.total / 10) ||
      meta.hasNextPage !== (page < meta.totalPages) ||
      data.length !== Math.max(0, Math.min(10, meta.total - (page - 1) * 10)) ||
      data.some(order => !validOrderId(order?.orderId) || !order.firstItem?.productName ||
        !Number.isFinite(Date.parse(order.createdAt)) || order.currency !== "INR" ||
        !Number.isSafeInteger(order.total) || !Number.isSafeInteger(order.itemCount) || order.itemCount < 1)) {
    throw new ApiError("Could not verify order history.", "INVALID_RESPONSE");
  }
  return { data, meta };
}

export async function readHistory(page, signal) {
  // The paginated endpoint returns metadata alongside data. Keep both.
  const result = await request("/orders", { withCredentials: true, signal, params: { page, limit: 10 } });
  return parseHistory(result, page);
}
