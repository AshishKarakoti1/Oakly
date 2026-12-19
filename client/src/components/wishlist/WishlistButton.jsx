import { PiHeart, PiHeartFill } from "react-icons/pi";
import { useWishlist } from "../../hooks/useWishlist";
import { describeVariant } from "../../services/products";

export default function WishlistButton({ productId, productName, variant, card = false }) {
  const { busy, isSaved, toggleWishlist } = useWishlist();
  const saved = isSaved(productId, variant.id);
  const Icon = saved ? PiHeartFill : PiHeart;
  const selection = [productName, describeVariant(variant)].filter(Boolean).join(", ");

  return (
    <button
      type="button"
      aria-label={"Wishlist: " + selection}
      disabled={busy}
      aria-pressed={saved}
      title={(saved ? "Remove from wishlist: " : "Add to wishlist: ") + selection}
      onClick={() => toggleWishlist(productId, variant.id)}
      className={card
        ? "absolute top-1 right-1 grid size-11 place-items-center text-ink focus-visible:outline-2 md:top-2 md:right-2"
        : "grid min-h-14 w-14 shrink-0 place-items-center border border-ink transition-colors hover:bg-limestone focus-visible:-outline-offset-2 motion-reduce:transition-none"}
    >
      <Icon size={card ? 22 : 24} aria-hidden="true" />
    </button>
  );
}
