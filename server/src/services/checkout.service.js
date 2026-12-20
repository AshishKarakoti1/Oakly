import { createHash } from "node:crypto";
import { readShopping } from "./shopping.service.js";
import { resolveItems } from "./variant.service.js";
import { accountOperation } from "../utils/account.js";
import AppError from "../utils/AppError.js";

export function checkCart({ cart, revision }, expectedRevision) {
  if (revision !== expectedRevision) {
    throw new AppError(409, "SHOPPING_CONFLICT", "Shopping changed. Reload before checking out.");
  }
  if (!cart.length) throw new AppError(409, "EMPTY_CART", "Add an item before checking out.");
  const seen = new Set();
  for (const { variantId, productId, quantity } of cart) {
    if (!variantId || !productId || seen.has(variantId) || !Number.isSafeInteger(quantity) || quantity < 1) {
      throw new AppError(409, "INVALID_CART", "Review your cart before checking out.");
    }
    seen.add(variantId);
  }
}

function invalidCatalogue() {
  return new AppError(503, "CHECKOUT_UNAVAILABLE", "Could not verify the catalogue. Please retry.");
}

// Accept resolved records so placement can reuse the calculation inside its own transaction.
export function calculatePreview(userId, { cart, revision }, rows) {
  if (rows.length !== cart.length) throw invalidCatalogue();
  const issues = [];
  const items = [];
  let subtotal = 0;
  for (const [index, line] of cart.entries()) {
    const { productId, variantId, quantity } = line;
    const row = rows[index];
    if (row?.productId !== productId || row.variantId !== variantId) throw invalidCatalogue();
    if (row.status === "unavailable") {
      issues.push({ productId, variantId, reason: "unavailable" });
      continue;
    }
    const { product, variant } = row;
    if (product?.id !== productId || variant?.id !== variantId ||
        !Number.isSafeInteger(variant.stock) || variant.stock < 0 ||
        row.status !== (variant.stock ? "available" : "sold_out") ||
        !Number.isSafeInteger(variant.price) || variant.price < 1) throw invalidCatalogue();
    if (variant.stock < quantity) {
      issues.push({ productId, variantId, reason: variant.stock ? "insufficient_stock" : "sold_out",
        stock: variant.stock });
      continue;
    }
    const { name, color, size, capacity, upholstery, image, price } = variant;
    items.push({ productId, variantId, productName: product.name, variantName: name,
      color, size, capacity, upholstery, image: image ?? null, unitPrice: price, quantity });
    subtotal += price * quantity;
  }
  if (issues.length) {
    throw new AppError(409, "CART_UNAVAILABLE", "Review unavailable items in your cart.", issues);
  }

  // Tax is included in the catalogue price. All amounts are whole rupees.
  const shipping = subtotal >= 10000 ? 0 : 499;
  const total = subtotal + shipping;
  if (!Number.isSafeInteger(total)) throw invalidCatalogue();
  const preview = { revision, items, currency: "INR", subtotal, shipping, total };
  // This is a change detector, not authorization or a stock reservation.
  const previewId = createHash("sha256").update(JSON.stringify([userId, preview])).digest("hex");
  return { ...preview, previewId };
}

export async function previewCheckout(userId, expectedRevision) {
  const state = await readShopping(userId);
  checkCart(state, expectedRevision);
  const rows = await accountOperation(() => resolveItems(state.cart));
  return calculatePreview(userId, state, rows);
}
