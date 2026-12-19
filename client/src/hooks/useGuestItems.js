import { useEffect, useReducer, useRef } from "react";

export function useGuestItems(reducer, load, save) {
  const [items, dispatch] = useReducer(reducer, undefined, load);
  const previous = useRef(items);

  // Skip the initial read, including StrictMode's repeated mount effect.
  useEffect(() => {
    if (previous.current === items) return;
    if (save(items)) previous.current = items;
  }, [items, save]);

  return [items, dispatch];
}
