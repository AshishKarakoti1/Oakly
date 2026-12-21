import axios from "axios";

// The deployed browser uses the storefront origin for session cookies.
const url = import.meta.env?.PROD
  ? "/api/v1"
  : import.meta.env?.VITE_API_URL ?? globalThis.process?.env?.VITE_API_URL;
const relative = /^\/api\/v1\/?$/.test(url);
if (!relative && (!URL.canParse(url) || !/^https?:\/\//i.test(url))) {
  throw new Error("Set VITE_API_URL to the Oakly API base URL in client/.env.");
}

const http = axios.create({
  baseURL: url.replace(/\/+$/, ""),
  timeout: 15000,
  headers: { Accept: "application/json" },
});

export class ApiError extends Error {
  constructor(message, code, status = 0, details) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function isCanceled(error) {
  return axios.isCancel(error) || error?.name === "AbortError";
}

export async function request(path, options = {}) {
  try {
    const { data: body } = await http.request({ ...options, url: path });
    if (body?.success !== true || body.data == null) {
      throw new ApiError("Unexpected response from Oakly.", "INVALID_RESPONSE");
    }
    return body;
  } catch (error) {
    if (isCanceled(error) || !axios.isAxiosError(error)) throw error;
    if (error.response) {
      const { data, status } = error.response;
      throw new ApiError(
        data?.error?.message ?? "Oakly could not complete this request.",
        data?.error?.code ?? "HTTP_ERROR",
        status,
        data?.error?.details
      );
    }
    if (["ECONNABORTED", "ETIMEDOUT"].includes(error.code)) {
      throw new ApiError("The request timed out. Please retry.", "TIMEOUT");
    }
    throw new ApiError("Could not reach Oakly. Please retry.", "NETWORK_ERROR");
  }
}

// Only the private API needs cross-origin cookies in local development.
export async function accountRequest(path, { method = "GET", data, signal } = {}) {
  const orderEndpoint = (method === "POST" && path === "/orders") ||
    (method === "GET" && /^\/orders\/[a-f0-9]{24}$/.test(path));
  const dashboard = method === "GET" && path === "/admin/dashboard";
  if (!dashboard && !orderEndpoint && path !== "/checkout/preview" && !/^\/(auth|users|shopping)(\/|$)/.test(path)) {
    throw new ApiError("Unexpected account endpoint.", "INVALID_ENDPOINT");
  }
  const write = method !== "GET";
  const body = await request(path, {
    method,
    signal,
    withCredentials: true,
    headers: write ? { "X-Oakly-Request": "1", "Content-Type": "application/json" } : {},
    data: write ? data ?? {} : undefined,
  });
  return body.data;
}

