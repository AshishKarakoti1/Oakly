import { useEffect, useState } from "react";
import CartDrawer from "../components/cart/CartDrawer";
import { CartContext } from "../hooks/useCart";
import { cartReducer, getCartSummary } from "../reducers/cartReducer";
import { useGuestItems } from "../hooks/useGuestItems";
import { useShoppingItems } from "../hooks/useShoppingItems";
import { loadCart, saveCart } from "../utils/storage";

export default function CartProvider({ children }) {
  const [opener, setOpener] = useState(null);
  const [items, dispatch] = useGuestItems(cartReducer, loadCart, saveCart);
  const resolution = useShoppingItems(items, "/cart", Boolean(opener));
  const { data, resolve } = resolution;

  useEffect(() => {
    if (data) dispatch({ type: "reconcile", data });
  }, [data, dispatch]);

  const value = {
    ...getCartSummary(items, resolve),
    resolution,
    openCart: setOpener,
    getQuantity(productId, variantId) {
      return items.find((i) => i.productId === productId && i.variantId === variantId)?.quantity ?? 0;
    },
    addToCart(productId, variant, quantity = 1) {
      dispatch({ type: "add", productId, variantId: variant.id, quantity, stock: variant.stock });
    },
    setQuantity(productId, variantId, quantity) {
      const stock = resolve({ productId, variantId })?.variant?.stock;
      dispatch({ type: "setQuantity", productId, variantId, quantity, stock });
    },
    removeFromCart(productId, variantId) {
      dispatch({ type: "remove", productId, variantId });
    },
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {opener && <CartDrawer opener={opener} onClose={() => setOpener(null)} />}
    </CartContext.Provider>
  );
}
