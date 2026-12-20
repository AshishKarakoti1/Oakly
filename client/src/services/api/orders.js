import { accountRequest, ApiError } from "./client.js";

export const validOrderId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/.test(id);

export async function readOrder(id, signal) {
  if (!validOrderId(id)) throw new ApiError("Invalid order.", "ORDER_NOT_FOUND", 404);
  const order = await accountRequest("/orders/" + id, { signal });
  if (order?.orderId !== id || !order.address || !order.items?.length ||
      !Number.isSafeInteger(order.total) || order.currency !== "INR") {
    throw new ApiError("Could not verify this order.", "INVALID_RESPONSE");
  }
  return order;
}

// One closure per reviewed checkout. Reuse its exact payload if the response was lost.
export function createAttempt(preview, address, payment, send = accountRequest) {
  const data = {
    revision: preview.revision, previewId: preview.previewId, address,
    paymentMethod: payment.paymentMethod, simulateFailure: payment.simulateFailure,
    idempotencyKey: crypto.randomUUID(),
  };
  let pending;
  async function submit() {
    const receipt = await send("/orders", { method: "POST", data });
    if (!validOrderId(receipt?.orderId)) {
      throw new ApiError("Could not confirm this order.", "INVALID_RESPONSE");
    }
    return receipt.orderId;
  }
  return () => {
    if (!pending) {
      pending = submit().catch((error) => {
        pending = null;
        throw error;
      });
    }
    return pending;
  };
}
