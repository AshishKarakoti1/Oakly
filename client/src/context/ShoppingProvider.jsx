import { transfer } from "../services/guestMigration";
import { accountRequest } from "../services/api/client";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { ShoppingContext } from "../hooks/useShopping";
import { readShopping, editShopping } from "../services/api/accountShopping";

const empty = { cart: [], wishlist: [], revision: 0 };

function submit(data, signal) {
  return accountRequest("/shopping/merge", { method: "POST", data, signal });
}

async function loadAccount(owner, signal) {
  const snapshot = await readShopping(signal);
  signal.throwIfAborted();
  try {
    return await transfer(owner, snapshot, submit, signal);
  } catch (failure) {
    if (signal.aborted || failure.status === 401) throw failure;
    if (failure.code === "MIGRATION_EXPIRED" || failure.code === "MIGRATION_MISMATCH") {
      return { snapshot, info: "Guest items are still saved on this device. The transfer needs manual review to avoid duplicates." };
    }
    if (failure.code === "SHOPPING_LIMIT") {
      return { snapshot, info: "Reduce your account lists to make room for guest items, then refresh." };
    }
    return { snapshot, error: "Guest items could not be confirmed. Your saved copy is safe. Reload to retry." };
  }
}

export default function ShoppingProvider({ children }) {
  const { status, user, restore, pending } = useAuth();
  const owner = status === "authenticated" ? user.id : null;
  const guest = status === "guest";
  const [record, setRecord] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const active = useRef(null);
  if (record && record.owner !== owner) setRecord(null);
  const current = owner && record?.owner === owner ? record : null;
  const snapshot = current?.snapshot;
  const error = current?.error;
  const ready = guest || Boolean(snapshot);
  const busy = !ready || Boolean(current?.saving || error || pending === "logout");

  useEffect(() => {
    if (!owner) return;
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;

    // Serialize the read and transfer across tabs on the same storefront origin.
    const run = () => loadAccount(owner, signal);
    const task = navigator.locks
      ? navigator.locks.request("oakly-shopping-transfer", { signal }, run)
      : run();
    task.then((result) => {
      if (!signal.aborted) setRecord({ owner, ...result });
    }).catch((error) => {
      if (signal.aborted) return;
      setRecord({ owner, error: "Could not load your cart and wishlist." });
      if (error.status === 401) restore().catch(() => {});
    });
    return () => {
      controller.abort();
      active.current = null;
    };
  }, [owner, attempt, restore]);

  // Both lists share one revision. Only publish a write the server acknowledges.
  async function edit(list, action) {
    const controller = active.current;
    if (!controller || busy || !snapshot) return;
    active.current = null;
    const { signal } = controller;
    setRecord({ owner, snapshot, saving: true });
    try {
      const updated = await editShopping(snapshot, list, action, signal);
      if (!signal.aborted) setRecord({ owner, snapshot: updated });
    } catch (failure) {
      if (signal.aborted) return;
      const message = failure.code === "SHOPPING_CONFLICT"
        ? "Your lists changed elsewhere. Reload before editing."
        : failure.code === "INSUFFICIENT_STOCK"
          ? "There is not enough stock. Reload to check availability."
          : "Could not confirm this change. Reload to check your lists.";
      setRecord({ owner, snapshot, error: message });
      if (failure.status === 401) restore().catch(() => {});
    } finally {
      if (!signal.aborted) active.current = controller;
    }
  }

  function reload() {
    if (status === "unavailable") restore().catch(() => {});
    else {
      setRecord(null);
      setAttempt((n) => n + 1);
    }
  }

  function dismiss() {
    setRecord((value) => value && { ...value, info: null });
  }

  const notice = status === "unavailable" ? "Could not verify your session." : error;
  const value = { guest, ready, busy, snapshot: snapshot ?? empty, edit, notice, reload, info: current?.info, dismiss };
  return <ShoppingContext.Provider value={value}>{children}</ShoppingContext.Provider>;
}