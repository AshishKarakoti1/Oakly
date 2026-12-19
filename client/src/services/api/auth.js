import { accountRequest, ApiError } from "./client.js";

function invalidResponse() {
  return new ApiError("Could not verify the account response.", "INVALID_RESPONSE");
}

function readUser(data) {
  const user = data?.user;
  if (!user || !/^[a-f0-9]{24}$/.test(user.id) || typeof user.id !== "string" ||
      typeof user.firstName !== "string" || !user.firstName.trim() ||
      typeof user.lastName !== "string" || typeof user.email !== "string" ||
      !user.email.includes("@") || !["customer", "admin"].includes(user.role)) {
    throw invalidResponse();
  }
  const { id, firstName, lastName, email, role } = user;
  return { id, firstName, lastName, email, role };
}

function readMessage(data) {
  if (typeof data?.message !== "string" || !data.message.trim()) throw invalidResponse();
  return data.message;
}

export async function getCurrentUser(signal) {
  try {
    return readUser(await accountRequest("/auth/me", { signal }));
  } catch (error) {
    if (error.status === 401 && error.code === "UNAUTHENTICATED") return null;
    throw error;
  }
}

export async function register({ firstName, lastName, email, password }, signal) {
  return readMessage(await accountRequest("/auth/register", {
    method: "POST", data: { firstName, lastName, email, password }, signal,
  }));
}

export async function login({ email, password }, signal) {
  return readUser(await accountRequest("/auth/login", {
    method: "POST", data: { email, password }, signal,
  }));
}

export async function updateProfile({ firstName, lastName }, signal) {
  return readUser(await accountRequest("/users/me", {
    method: "PATCH", data: { firstName, lastName }, signal,
  }));
}

export async function logout(signal) {
  return readMessage(await accountRequest("/auth/logout", { method: "POST", signal }));
}
