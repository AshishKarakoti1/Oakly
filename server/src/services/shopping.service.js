import ShoppingState from "../models/ShoppingState.js";
import { findVariant } from "./variant.service.js";
import { accountOperation } from "../utils/account.js";
import AppError from "../utils/AppError.js";

function conflict() {
  return new AppError(409, "SHOPPING_CONFLICT", "Shopping changed. Reload before trying again.");
}

function snapshot({ cart, wishlist, revision }) {
  return { cart, wishlist, revision };
}

export async function readShopping(userId) {
  const state = await accountOperation(() => ShoppingState.findOne({ userId })
    .select("cart wishlist revision -_id").lean());
  return state ? snapshot(state) : { cart: [], wishlist: [], revision: 0 };
}

// Revision zero represents an account with no stored document yet.
export async function saveShopping(userId, revision, changes) {
  return accountOperation(async () => {
    if (revision === 0) {
      try {
        const created = await ShoppingState.create({ userId, ...changes, revision: 1 });
        return snapshot(created.toObject());
      } catch (error) {
        if (error.code === 11000 && error.keyPattern?.userId) throw conflict();
        throw error;
      }
    }
    // Match the revision in the write itself so a concurrent edit cannot be lost.
    const updated = await ShoppingState.findOneAndUpdate(
      { userId, revision }, { $set: changes, $inc: { revision: 1 } },
      { returnDocument: "after", runValidators: true }
    ).lean();
    if (!updated) throw conflict();
    return snapshot(updated);
  });
}

export async function editSelection(userId, list, remove, input) {
  const { productId, variantId, revision, quantity } = input;
  const state = await readShopping(userId);
  if (state.revision !== revision) throw conflict();

  const items = state[list];
  const index = items.findIndex((item) => item.variantId === variantId);
  if (index !== -1 && items[index].productId !== productId) {
    throw new AppError(404, "VARIANT_NOT_FOUND", "Configuration not found.");
  }

  if (remove) {
    // A retired configuration must remain removable without a catalogue lookup.
    if (index === -1) return state;
    items.splice(index, 1);
  } else {
    const match = await accountOperation(() => findVariant(variantId));
    if (match.productId !== productId) {
      throw new AppError(404, "VARIANT_NOT_FOUND", "Configuration not found.");
    }
    if (list === "cart" && quantity > match.variant.stock) {
      throw new AppError(409, "INSUFFICIENT_STOCK", "Requested quantity unavailable.",
        { stock: match.variant.stock });
    }
    if (index !== -1 && (list === "wishlist" || items[index].quantity === quantity)) return state;
    const item = { productId, variantId };
    if (list === "cart") item.quantity = quantity;
    if (index === -1) items.push(item);
    else items[index] = item;
  }
  return saveShopping(userId, revision, { [list]: items });
}
