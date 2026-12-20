import { createHash } from "node:crypto";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import ShoppingState from "../models/ShoppingState.js";
import AppError from "../utils/AppError.js";
import { accountOperation } from "../utils/account.js";
import { checkCart, calculatePreview } from "./checkout.service.js";
import { resolveItems } from "./variant.service.js";

function receipt(order, replayed) {
  return {
    orderId: String(order._id), status: order.status, paymentStatus: order.paymentStatus,
    total: order.total, currency: order.currency, replayed,
  };
}

async function replay(key, fingerprint, session) {
  const previous = await Order.findOne(key)
    .select("requestFingerprint status paymentStatus total currency").session(session).lean();
  if (!previous) return null;
  if (previous.requestFingerprint !== fingerprint) {
    throw new AppError(409, "IDEMPOTENCY_CONFLICT", "Use a new checkout key for a changed request.");
  }
  return receipt(previous, true);
}

async function deductStock(items, session) {
  // Match the ID and stock on the same embedded variant. Keep session operations sequential.
  for (const { productId, variantId, quantity } of items) {
    const result = await Product.updateOne({
      id: productId, isActive: true,
      variants: { $elemMatch: { id: variantId, stock: { $gte: quantity } } },
    }, { $inc: { "variants.$.stock": -quantity } }, { session });
    if (result.modifiedCount !== 1) {
      throw new AppError(409, "INSUFFICIENT_STOCK", "Stock changed. Review your cart.");
    }
  }
}

export async function placeOrder(user, input) {
  const { idempotencyKey, revision, address, paymentMethod, previewId, simulateFailure } = input;
  const key = { userId: user.id, idempotencyKey };
  // Zod normalizes the field order and address before this point.
  const fingerprint = createHash("sha256").update(JSON.stringify(input)).digest("hex");

  return accountOperation(async () => {
    if (Order.db.readyState !== 1) {
      throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
    }
    await Order.init();
    const session = await Order.db.startSession();
    try {
      return await session.withTransaction(async () => {
        // A lost response can be retried even after the cart has been cleared.
        const existing = await replay(key, fingerprint, session);
        if (existing) return existing;

        const state = await ShoppingState.findOne({ userId: user.id })
          .select("cart revision").session(session).lean() ?? { cart: [], revision: 0 };
        checkCart(state, revision);
        const rows = await resolveItems(state.cart, { session });
        const current = calculatePreview(user.id, state, rows);
        if (current.previewId !== previewId) {
          throw new AppError(409, "PREVIEW_CHANGED", "Review the updated checkout before placing your order.");
        }
        if (simulateFailure) {
          if (paymentMethod !== "simulated") {
            throw new AppError(400, "INVALID_SIMULATION", "Only online payment can simulate a failure.");
          }
          throw new AppError(402, "PAYMENT_FAILED", "Simulated payment failed. Please try again.");
        }

        await deductStock(current.items, session);
        const { items, subtotal, shipping, total, currency } = current;
        const order = new Order({
          ...key, requestFingerprint: fingerprint, email: user.email, address,
          items, subtotal, shipping, total, currency, paymentMethod,
          paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
        });
        await order.save({ session });

        const result = await ShoppingState.updateOne({ userId: user.id, revision },
          { $set: { cart: [] }, $inc: { revision: 1 } }, { session });
        if (result.modifiedCount !== 1) {
          throw new AppError(409, "SHOPPING_CONFLICT", "Shopping changed. Reload your cart.");
        }
        return receipt(order, false);
      }, { readPreference: "primary", readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } });
    } catch (error) {
      // A concurrent request may have committed the same unique customer/key pair.
      if (error.code === 11000) {
        const existing = await replay(key, fingerprint, null);
        if (existing) return existing;
      }
      if (error.code === 20 || error.hasErrorLabel?.("UnknownTransactionCommitResult")) {
        throw new AppError(503, "ORDER_UNCONFIRMED", "Retry with the same checkout key.");
      }
      throw error;
    } finally {
      await session.endSession();
    }
  });
}
