import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useRequest } from "./useCatalogue";
import { resolveSelections } from "../services/api/shopping.js";
import { selectionKey } from "../services/guestSelections.js";

async function loadSelections({ pairs }, signal) {
  const items = JSON.parse(pairs);
  const rows = await resolveSelections(items, signal);
  return new Map(rows.map((row) => [selectionKey(row), row]));
}

export function useShoppingItems(items, page, drawerOpen = false) {
  const { pathname } = useLocation();
  const visible = pathname === page || drawerOpen;
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!visible || !items.length) return;
    const onFocus = () => setRefresh((n) => n + 1);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [visible, items.length]);

  // Quantity changes don't affect the lookup. A new selection or visit gets a fresh key.
  const pairs = JSON.stringify(items.map(({ productId, variantId }) => ({ productId, variantId })));
  const key = useMemo(() => pairs === "[]" ? null : { pairs, visible, refresh }, [pairs, visible, refresh]);
  const state = useRequest(loadSelections, key);
  return {
    ...state,
    resolve: (item) => state.data?.get(selectionKey(item)),
  };
}
