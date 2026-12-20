import { ApiError, request } from "./client.js";
import { validOrderId } from "./orders.js";

export const nextSteps = {
  placed: ["processing","cancelled"], processing: ["shipped","cancelled"],
  shipped: ["delivered"], delivered: [], cancelled: [],
};
export const filters = {
  status: Object.keys(nextSteps),
  paymentMethod: ["cod","simulated"],
  paymentStatus: ["pending","paid","refunded","voided"],
};

export function orderQuery(input) {
  const source = new URLSearchParams(input);
  const params = new URLSearchParams();
  for (const [key,values] of Object.entries(filters)) {
    const value = source.get(key);
    if (values.includes(value)) params.set(key,value);
  }
  const page = source.get("page");
  if (/^[1-9]\d{0,6}$/.test(page) && Number(page) <= 1000000 && page !== "1") params.set("page",page);
  return params;
}

export function ordersPath(input,page) {
  const params = orderQuery(input);
  if (page !== undefined) params.set("page",String(page));
  const query = orderQuery(params).toString();
  return "/admin/orders" + (query ? "?" + query : "");
}

const count = n => Number.isSafeInteger(n) && n >= 0;
const text = s => typeof s === "string" && s.length > 0;
const invalid = () => new ApiError("Could not verify order data.","INVALID_RESPONSE");
function valid(o) {
  return validOrderId(o?.orderId) && text(o.createdAt) && Number.isFinite(Date.parse(o.createdAt)) &&
    o.currency === "INR" && count(o.total) &&
    Object.entries(filters).every(([key,values]) => values.includes(o[key]));
}

export async function loadOrders(key,signal) {
  const source = new URLSearchParams(key);
  const params = orderQuery(source);
  const q = source.get("q")?.trim().slice(0,120);
  if (q) params.set("q",q);
  const { data } = await request("/admin/orders",{ withCredentials:true, params, signal });
  if (!count(data?.total) || data.page !== Number(params.get("page") || 1) || data.limit !== 10 ||
      data.totalPages !== Math.ceil(data.total/10) || !Array.isArray(data.items) ||
      data.items.length !== Math.min(10,Math.max(0,data.total-(data.page-1)*10)) ||
      !data.items.every(o => valid(o) && text(o.customer) && count(o.itemCount) && o.itemCount > 0)) throw invalid();
  return data;
}

function path(id) {
  if (!validOrderId(id)) throw new ApiError("Order not found.","ORDER_NOT_FOUND",404);
  return "/admin/orders/"+id;
}

export function verifyOrder(o,id) {
  if (!valid(o) || o.orderId !== id || !text(o.email) ||
      !["fullName","mobile","building","locality","city","state","pinCode","country"].every(k => text(o.address?.[k])) ||
      (o.address.landmark != null && typeof o.address.landmark !== "string") ||
      !count(o.subtotal) || !count(o.shipping) || o.subtotal + o.shipping !== o.total ||
      !Array.isArray(o.items) || !o.items.length ||
      !o.items.every(i => text(i?.variantId) && text(i.productName) && text(i.variantName) &&
        count(i.quantity) && i.quantity > 0 && count(i.unitPrice)) ||
      o.items.reduce((sum,i) => sum+i.quantity*i.unitPrice,0) !== o.subtotal) throw invalid();
  return o;
}

export async function loadAdminOrder(id,signal) {
  const { data } = await request(path(id),{ withCredentials:true, signal });
  return verifyOrder(data,id);
}

export async function moveOrder(order,status) {
  if (!filters.status.includes(order.status) || !nextSteps[order.status].includes(status)) {
    throw new ApiError("Invalid order transition.","INVALID_TRANSITION");
  }
  const { data } = await request(path(order.orderId)+"/status",{
    method:"PATCH", withCredentials:true,
    headers:{ "Content-Type":"application/json", "X-Oakly-Request":"1" },
    data:{ expectedStatus:order.status, status },
  });
  if (data.status !== status) throw invalid();
  return verifyOrder(data,order.orderId);
}
