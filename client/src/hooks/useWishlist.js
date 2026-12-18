import { createContext, useContext } from "react";

export const WishlistContext = createContext(null);

export function useWishlist() {
  const wishlist = useContext(WishlistContext);
  if (!wishlist) throw new Error("useWishlist must be used inside WishlistProvider.");
  return wishlist;
}
