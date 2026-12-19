import { useState } from "react";
import WishlistButton from "../wishlist/WishlistButton";
import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/formatPrice";
import QuantitySelector from "./QuantitySelector";

export default function ProductPurchase({ productId, variant, price }) {
  const { busy, getQuantity, addToCart, openCart } = useCart();
  const inCart = getQuantity(productId, variant.id);
  const remaining = Math.max(0, variant.stock - inCart);
  const soldOut = variant.stock === 0;
  const [requested, setRequested] = useState(1);
  const quantity = Math.min(requested, remaining);

  function changeQuantity(value) {
    setRequested(value);
  }

  function handleAdd(event) {
    if (quantity < 1 || quantity > remaining) return;
    addToCart(productId, variant, quantity);
    setRequested(1);
    openCart(event.currentTarget);
  }

  function stockLabel() {
    if (inCart > 0) return inCart + " in cart · " + remaining + " more available";
    return remaining <= 3 ? "Only " + remaining + " left" : "In stock";
  }

  return (
    <div className="mt-6">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
        {soldOut ? (
          <p className="type-body text-graphite">This configuration is unavailable.</p>
        ) : remaining === 0 ? (
          <p className="type-body text-graphite">
            You have reached the stock limit for this selection ({inCart} in cart).
          </p>
        ) : (
          <>
            <QuantitySelector
              quantity={quantity}
              stock={remaining}
              onChange={changeQuantity}
            />
            <p className={remaining <= 3 ? "text-sm text-brick" : "text-sm text-graphite"}>
              {stockLabel()}
            </p>
          </>
        )}
      </div>

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          aria-haspopup="dialog"
          disabled={busy || remaining === 0}
          onClick={handleAdd}
          className="flex min-h-14 min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 bg-ink px-3 py-3 font-medium text-ivory transition-colors enabled:hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory disabled:cursor-not-allowed disabled:bg-warm-grey disabled:text-graphite motion-reduce:transition-none"
        >
          {soldOut ? "Sold out" : remaining === 0 ? "Maximum in cart" : (
            <>
              <span>Add to Cart</span>
              <span aria-hidden="true">—</span>
              <span className="tabular-nums">{formatPrice(price * quantity)}</span>
            </>
          )}
        </button>
        <WishlistButton productId={productId} variant={variant} />
      </div>
    </div>
  );
}
