// Only send the two fields accepted by the order API. Payment status belongs to the server.
export function paymentChoice(method, outcome = "success") {
  if (method === "cod") return { paymentMethod: "cod", simulateFailure: false };
  if (method !== "simulated" || !["success", "failure"].includes(outcome)) return null;
  return { paymentMethod: "simulated", simulateFailure: outcome === "failure" };
}
