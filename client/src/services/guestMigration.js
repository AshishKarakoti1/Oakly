import { loadCart, loadWishlist } from "../utils/storage.js";

const key = "oakly:pending-shopping:v1";
const keys = { cart: "oakly:cart:v1", wishlist: "oakly:wishlist:v1" };
export const guestChanged = "oakly:guest-changed";

function save(queue) {
  if (queue.length) localStorage.setItem(key, JSON.stringify(queue));
  else localStorage.removeItem(key);
}

// A durable copy must exist before the guest keys can be reused after sign-out.
function stage(accountId, queue) {
  const cart = loadCart();
  const wishlist = loadWishlist();
  if (!cart.length && !wishlist.length) return;
  const migrationId = Date.now() + ":" + crypto.randomUUID();
  queue.push({ accountId, migrationId, cart, wishlist, staging: true });
  save(queue);
}

// Finish an interrupted transfer without deleting a newer selection.
function finishStaging(queue) {
  for (const entry of queue) {
    if (!entry.staging) continue;
    for (const [list, load] of [["cart", loadCart], ["wishlist", loadWishlist]]) {
      if (!entry[list].length) continue;
      const items = load();
      if (!items.length) continue;
      if (JSON.stringify(items) !== JSON.stringify(entry[list])) {
        throw new Error("Guest selections changed during transfer.");
      }
      localStorage.removeItem(keys[list]);
    }
    delete entry.staging;
    save(queue);
    window.dispatchEvent(new Event(guestChanged));
  }
}

export async function transfer(accountId, snapshot, submit, signal) {
  signal.throwIfAborted();
  const queue = JSON.parse(localStorage.getItem(key) ?? "[]");
  finishStaging(queue);
  stage(accountId, queue);
  finishStaging(queue);
  let replayed = false;
  let adjusted = false;
  for (const entry of queue.filter((item) => item.accountId === accountId)) {
    signal.throwIfAborted();
    const result = await submit({ ...entry, revision: snapshot.revision }, signal);
    signal.throwIfAborted();
    if (result.migrationId !== entry.migrationId ||
        !Number.isSafeInteger(result.revision) || !Array.isArray(result.cart) ||
        !Array.isArray(result.wishlist) || !Array.isArray(result.adjustments)) {
      throw new Error("Unconfirmed transfer.");
    }
    snapshot = result;
    replayed ||= result.replayed;
    adjusted ||= result.adjustments.length > 0;
    queue.splice(queue.indexOf(entry), 1);
    save(queue);
  }
  const info = adjusted ? "Stock changed. Please review your cart." :
    replayed ? "Your saved items were recovered. Please check your cart quantities." : null;
  return { snapshot, info };
}
