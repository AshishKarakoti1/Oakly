import { useEffect, useMemo, useReducer } from "react";
import { WishlistContext } from "../hooks/useWishlist";
import { wishlistReducer } from "../reducers/wishlistReducer";
import { resolveShoppingItem } from "../services/shopping";
import { loadWishlist, saveWishlist } from "../utils/storage";

export default function WishlistProvider({ children }) {
  const [items, dispatch] = useReducer(wishlistReducer, undefined, loadWishlist);

  useEffect(() => {
    saveWishlist(items);
  }, [items]);

  const value = useMemo(() => {
    const savedItems = items.map(resolveShoppingItem).filter(Boolean);

    return {
      savedItems,
      wishlistCount: savedItems.length,
      isSaved(productId, variantId) {
        return items.some(
          (item) => item.productId === productId && item.variantId === variantId
        );
      },
      addToWishlist(productId, variantId) {
        dispatch({ type: "add", productId, variantId });
      },
      removeFromWishlist(productId, variantId) {
        dispatch({ type: "remove", productId, variantId });
      },
      toggleWishlist(productId, variantId) {
        dispatch({ type: "toggle", productId, variantId });
      },
    };
  }, [items]);

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}
