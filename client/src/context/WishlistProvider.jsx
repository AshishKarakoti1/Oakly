import { WishlistContext } from "../hooks/useWishlist";
import { wishlistReducer } from "../reducers/wishlistReducer";
import { useGuestItems } from "../hooks/useGuestItems";
import { useShoppingItems } from "../hooks/useShoppingItems";
import { loadWishlist, saveWishlist } from "../utils/storage";

export default function WishlistProvider({ children }) {
  const [items, dispatch] = useGuestItems(wishlistReducer, loadWishlist, saveWishlist);
  const resolution = useShoppingItems(items, "/wishlist");
  const value = {
    resolution,
    savedItems: items.map((item) => {
      const row = resolution.resolve(item);
      if (!row || row.status === "unavailable") {
        return { ...item, unresolved: true, status: row?.status };
      }
      return row;
    }),
    wishlistCount: items.length,
    isSaved(productId, variantId) {
      return items.some((i) => i.productId === productId && i.variantId === variantId);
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

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
