import RequestStatus from "../catalogue/RequestStatus";
import { Link } from "react-router-dom";
import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/formatPrice";

export default function CartSummary({ onClose }) {
  const { subtotal, itemCount, resolution } = useCart();

  return (
    <>
      <RequestStatus state={resolution} label="prices and availability" />
      <div className="flex justify-between text-lg font-medium" role="status" aria-atomic="true">
        <span className="sr-only">{itemCount} in cart. </span>
        <span>Subtotal</span>
        <span className="tabular-nums">{subtotal === null ? "Pending" : formatPrice(subtotal)}</span>
      </div>
      <button type="button" disabled
        className="mt-3 min-h-12 w-full cursor-not-allowed bg-limestone px-4 text-graphite">
        Checkout (coming soon)
      </button>
      {onClose && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
          <Link to="/cart" onClick={onClose}
            className="flex min-h-11 items-center bg-ink px-5 text-ivory hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory">
            View Cart
          </Link>
          <button type="button" onClick={onClose}
            className="min-h-11 text-sm underline underline-offset-4">
            Continue Shopping
          </button>
        </div>
      )}
    </>
  );
}
