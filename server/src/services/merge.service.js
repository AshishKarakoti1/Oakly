import { createHash } from "node:crypto";
import ShoppingState from "../models/ShoppingState.js";
import { accountOperation } from "../utils/account.js";
import AppError from "../utils/AppError.js";
import { saveShopping } from "./shopping.service.js";
import { resolveItems } from "./variant.service.js";

const lifetime = 7 * 24 * 60 * 60 * 1000;
const maxReceipts = 64;

export function combineSelections(state, guest) {
  const owners = new Map();
  function combine(list) {
    const lines = new Map();
    for (const { productId, variantId, quantity } of [...state[list], ...guest[list]]) {
      if (owners.has(variantId) && owners.get(variantId) !== productId) {
        throw new AppError(400, "INVALID_CONFIGURATION", "Conflicting product and variant IDs.");
      }
      owners.set(variantId, productId);
      const line = { productId, variantId };
      if (list === "cart") {
        line.quantity = (lines.get(variantId)?.quantity ?? 0) + quantity;
        if (!Number.isSafeInteger(line.quantity)) {
          throw new AppError(400, "INVALID_QUANTITY", "Combined quantity is too large.");
        }
      }
      lines.set(variantId, line);
    }
    if (lines.size > 200) {
      throw new AppError(409, "SHOPPING_LIMIT", "Reduce the list to 200 configurations before merging.");
    }
    return [...lines.values()];
  }
  return { cart: combine("cart"), wishlist: combine("wishlist") };
}

export function reconcile(cart, rows) {
  const adjustments = [];
  const checked = cart.map((item, index) => {
    const { productId, variantId, quantity } = item;
    const row = rows[index];
    if (!row || row.productId !== productId || row.variantId !== variantId) {
      throw new AppError(503, "INVENTORY_UNAVAILABLE", "Unable to confirm inventory.");
    }
    if (row.status === "unavailable") {
      adjustments.push({ productId, variantId, reason: row.status, quantity });
      return item;
    }
    const stock = row.variant?.stock;
    if (!Number.isSafeInteger(stock) || stock < 0 ||
        row.status !== (stock === 0 ? "sold_out" : "available")) {
      throw new AppError(503, "INVENTORY_UNAVAILABLE", "Unable to confirm inventory.");
    }
    const next = Math.min(quantity, stock || 1);
    if (!stock || next !== quantity) {
      adjustments.push({ productId, variantId, reason: stock ? "stock_limit" : "sold_out",
        requested: quantity, quantity: next });
    }
    return { productId, variantId, quantity: next };
  });
  return { cart: checked, adjustments };
}

async function loadAccount(userId) {
  const state = await accountOperation(() => ShoppingState.findOne({ userId })
    .select("+appliedMigrations").lean());
  return state ?? { cart: [], wishlist: [], revision: 0 };
}

export async function mergeGuest(userId, guest) {
  if (guest.accountId !== userId) {
    throw new AppError(403, "ACCOUNT_MISMATCH", "Sign back into the original account.");
  }
  const { migrationId } = guest;
  const now = Date.now();
  const created = Number(migrationId.split(":")[0]);
  if (created > now + 300000 || created + lifetime <= now) {
    throw new AppError(409, "MIGRATION_EXPIRED", "Review saved selections before trying again.");
  }
  const fingerprint = createHash("sha256")
    .update(JSON.stringify([guest.cart, guest.wishlist])).digest("hex");

  // A committed response may have been lost. Check the receipt before the revision.
  function replay({ cart, wishlist, revision, appliedMigrations = [] }) {
    const prior = appliedMigrations.find((entry) => entry.migrationId === migrationId);
    if (!prior) return null;
    if (prior.fingerprint !== fingerprint) {
      throw new AppError(409, "MIGRATION_MISMATCH", "The original guest snapshot has changed.");
    }
    return { cart, wishlist, revision, migrationId, replayed: true, adjustments: [] };
  }

  const state = await loadAccount(userId);
  const previous = replay(state);
  if (previous) return previous;
  if (state.revision !== guest.revision) {
    throw new AppError(409, "SHOPPING_CONFLICT", "Refresh shopping before retrying.");
  }
  const receipts = (state.appliedMigrations ?? []).filter((entry) => entry.expiresAt > now);
  if (receipts.length >= maxReceipts) {
    throw new AppError(429, "MIGRATION_LIMIT", "Please retry later with the same guest snapshot.");
  }
  const { cart, wishlist } = combineSelections(state, guest);
  const selections = [...cart, ...wishlist];
  const rows = await accountOperation(() => resolveItems(selections, { rejectMismatch: true }));
  if (rows.length !== selections.length) {
    throw new AppError(503, "INVENTORY_UNAVAILABLE", "Incomplete inventory response.");
  }
  const checked = reconcile(cart, rows);
  receipts.push({ migrationId, fingerprint, expiresAt: new Date(created + lifetime) });
  try {
    const saved = await saveShopping(userId, state.revision, {
      cart: checked.cart, wishlist, appliedMigrations: receipts,
    });
    return { ...saved, migrationId, replayed: false, adjustments: checked.adjustments };
  } catch (error) {
    if (error.code !== "SHOPPING_CONFLICT") throw error;
    const concurrent = replay(await loadAccount(userId));
    if (concurrent) return concurrent;
    throw error;
  }
}
