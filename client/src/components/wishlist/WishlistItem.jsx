import { Link } from "react-router-dom";
import { PiHeartFill } from "react-icons/pi";
import { useCart } from "../../hooks/useCart";
import { useWishlist } from "../../hooks/useWishlist";
import { describeVariant } from "../../services/products";
import { formatPrice } from "../../utils/formatPrice";
import StoreImage from "../common/StoreImage";

export default function WishlistItem({ item }) {
  const { product, variant, price } = item;
  const { busy, removeFromWishlist } = useWishlist();
  const { addToCart, getQuantity, openCart } = useCart();
  function handleRemove(event) {
    const card = event.currentTarget.closest('[role="listitem"]');
    const neighbor = card.nextElementSibling ?? card.previousElementSibling;
    const target = neighbor?.querySelector("a, button") ?? card.closest("section");
    target?.focus();
    removeFromWishlist(item.productId, item.variantId);
  }

  if (item.unresolved) {
    return (
      <div role="listitem" className="col-span-2 md:col-span-4 xl:col-span-3">
        <p className="type-product break-words">{item.variantId}</p>
        <p className="mt-2 text-sm text-graphite">
          {item.status === "unavailable" ? "Unavailable. Your selection is saved." : "Your selection is saved."}
        </p>
        <button type="button" disabled={busy} onClick={handleRemove} aria-label={"Remove " + item.variantId}
          className="min-h-11 text-sm underline underline-offset-4">
          Remove
        </button>
      </div>
    );
  }

  const configuration = describeVariant(variant);
  const name = product.name + ", " + configuration;
  const soldOut = variant.stock === 0;
  const atLimit = getQuantity(product.id, variant.id) >= variant.stock;
  const label = soldOut ? "Sold out" : atLimit ? "Maximum in cart" : "Add to Cart";

  function handleAdd(event) {
    if (atLimit) return;
    addToCart(product.id, variant, 1);
    openCart(event.currentTarget);
  }

  return (
    <div role="listitem"
      className="relative col-span-2 flex min-w-0 flex-col md:col-span-4 xl:col-span-3">
      <Link
        to={`/products/${product.slug}?variant=${encodeURIComponent(variant.id)}`}
        className="group mb-4 block scroll-mt-28"
      >
        <div className="overflow-hidden bg-limestone">
          <StoreImage
            src={variant.image}
            label={product.name}
            className="aspect-4/5 w-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 md:mt-4">
          <h2 className="type-product">{product.name}</h2>
          <span className="text-sm tabular-nums md:text-base">{formatPrice(price)}</span>
        </div>
        <p className="mt-1 text-sm text-graphite">{configuration}</p>
      </Link>
      <button type="button" disabled={busy} onClick={handleRemove}
        aria-label={"Remove from wishlist: " + name}
        title="Remove from wishlist"
        className="absolute top-1 right-1 grid size-11 place-items-center text-ink focus-visible:outline-2 md:top-2 md:right-2">
        <PiHeartFill size={22} aria-hidden="true" />
      </button>
      <button type="button" onClick={handleAdd} disabled={busy || atLimit}
        aria-label={label + ": " + name} aria-haspopup="dialog"
        className="mt-auto min-h-12 w-full bg-ink px-2 py-2 text-sm font-medium text-ivory enabled:hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory disabled:cursor-not-allowed disabled:bg-limestone disabled:text-graphite md:text-base">
        {label}
      </button>
    </div>
  );
}
