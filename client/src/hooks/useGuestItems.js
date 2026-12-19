import { guestChanged } from "../services/guestMigration.js";
import { useEffect, useReducer, useRef } from "react";

export function useGuestItems(reducer, load, save) {
  const [items, dispatch] = useReducer(
    (state, action) => action.type === "syncStorage" ? action.items : reducer(state, action),
    undefined, load
  );
  const previous = useRef(items);

  useEffect(() => {
    function refresh(event) {
      if (event.type === "storage" && event.key !== null &&
          !["oakly:cart:v1", "oakly:wishlist:v1"].includes(event.key)) return;
      const items = load();
      previous.current = items;
      dispatch({ type: "syncStorage", items });
    }
    window.addEventListener(guestChanged, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(guestChanged, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [load]);

  // Skip the initial read, including StrictMode's repeated mount effect.
  useEffect(() => {
    if (previous.current === items) return;
    if (save(items)) previous.current = items;
  }, [items, save]);

  return [items, dispatch];
}
