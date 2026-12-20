import { accountRequest, ApiError } from "./client.js";

const amount = n => Number.isSafeInteger(n) && n >= 0;
const text = s => typeof s === "string" && s.length > 0;

export function validateDashboard(data) {
  if (!["products","orders","pending","paid","out","low","threshold"].every(k => amount(data?.[k])) ||
      !Array.isArray(data.recent) || !Array.isArray(data.alerts) ||
      !data.recent.every(o => text(o?._id) && text(o.status) && amount(o.total) &&
        text(o.createdAt) && Number.isFinite(Date.parse(o.createdAt))) ||
      !data.alerts.every(v => text(v?.id) && text(v.name) && text(v.variant) && amount(v.stock) &&
        (v.size == null || typeof v.size === "string"))) {
    throw new ApiError("Invalid dashboard response.", "INVALID_RESPONSE");
  }
  return data;
}

export async function loadDashboard(_, signal) {
  return validateDashboard(await accountRequest("/admin/dashboard", { signal }));
}
