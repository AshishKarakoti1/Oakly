import { useEffect, useMemo, useReducer, useState } from "react";
import CartDrawer from "../components/cart/CartDrawer";
import { CartContext } from "../hooks/useCart";
import { cartReducer, getCartSummary } from "../reducers/cartReducer";
import { loadCart, saveCart } from "../utils/storage";

export default function CartProvider({ children }) {
  const [opener, setOpener] = useState(null);
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  const value = useMemo(() => {
    const summary = getCartSummary(items);

    return {
      ...summary,
      openCart: setOpener,
      getQuantity(productId, variantId) {
        return items.find(
          (item) => item.productId === productId && item.variantId === variantId
        )?.quantity ?? 0;
      },
      addToCart(productId, variantId, quantity = 1) {
        dispatch({ type: "add", productId, variantId, quantity });
      },
      setQuantity(productId, variantId, quantity) {
        dispatch({ type: "setQuantity", productId, variantId, quantity });
      },
      removeFromCart(productId, variantId) {
        dispatch({ type: "remove", productId, variantId });
      },
    };
  }, [items]);

  return (
    <CartContext.Provider value={value}>
      {children}
      {opener && <CartDrawer opener={opener} onClose={() => setOpener(null)} />}
    </CartContext.Provider>
  );
}
