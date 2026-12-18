import { useState } from "react";
import { PiHeart } from "react-icons/pi";
import { formatPrice } from "../../utils/formatPrice";
import QuantitySelector from "./QuantitySelector";

export default function ProductPurchase({ variant, price }) {
  const { stock } = variant;
  const soldOut = stock === 0;
  const [quantity, setQuantity] = useState(soldOut ? 0 : 1);
  const [notice, setNotice] = useState("");

  function changeQuantity(value) {
    setQuantity(value);
    setNotice("");
  }

  // Phase 07 will connect these actions to the shared cart and wishlist.
  return (
    <div className="mt-6">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
        {soldOut ? (
          <p className="type-body text-graphite">This configuration is unavailable.</p>
        ) : (
          <>
            <QuantitySelector
              quantity={quantity}
              stock={stock}
              onChange={changeQuantity}
            />
            <p className={stock <= 3 ? "text-sm text-brick" : "text-sm text-graphite"}>
              {stock <= 3 ? "Only " + stock + " left" : "In stock"}
            </p>
          </>
        )}
      </div>

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          disabled={soldOut}
          onClick={() => setNotice("Cart preview only. No items were added.")}
          className="flex min-h-14 min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 bg-ink px-3 py-3 font-medium text-ivory transition-colors enabled:hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory disabled:cursor-not-allowed disabled:bg-warm-grey disabled:text-graphite motion-reduce:transition-none"
        >
          {soldOut ? "Sold out" : (
            <>
              <span>Add to Cart</span>
              <span aria-hidden="true">—</span>
              <span className="tabular-nums">{formatPrice(price * quantity)}</span>
            </>
          )}
        </button>
        <button
          type="button"
          aria-label="Add to wishlist"
          onClick={() => setNotice("Wishlist preview only. No items were saved.")}
          className="grid min-h-14 w-14 shrink-0 place-items-center border border-ink transition-colors hover:bg-limestone focus-visible:-outline-offset-2 motion-reduce:transition-none"
        >
          <PiHeart size={24} aria-hidden="true" />
        </button>
      </div>
      <p role="status" className="text-sm text-graphite empty:m-0 mt-3">{notice}</p>
    </div>
  );
}
