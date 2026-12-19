import { accountRequest } from "./client.js";

export function readShopping(signal) {
  return accountRequest("/shopping", { signal });
}

export function selectionRequest(snapshot, list, action) {
  const { productId, variantId, type, quantity } = action;
  const current = snapshot[list].find((item) => item.variantId === variantId);
  const remove = type === "remove" || (type === "toggle" && Boolean(current));
  const data = { productId, revision: snapshot.revision };
  if (list === "cart" && !remove) {
    data.quantity = type === "add" ? (current?.quantity ?? 0) + quantity : quantity;
  }
  return {
    path: "/shopping/" + list + "/items/" + encodeURIComponent(variantId),
    method: remove ? "DELETE" : "PUT",
    data,
  };
}

export function editShopping(snapshot, list, action, signal) {
  const { path, ...options } = selectionRequest(snapshot, list, action);
  return accountRequest(path, { ...options, signal });
}
