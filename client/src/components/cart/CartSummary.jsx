import { checkoutState } from "../../routes/checkoutState";
import RequestStatus from "../catalogue/RequestStatus";
import { Link } from "react-router-dom";
import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/formatPrice";

export default function CartSummary({ onClose }) {
  const cart = useCart();
  const { subtotal, itemCount, resolution } = cart;
  const state = checkoutState(cart);

  return (
    <>
      <RequestStatus state={resolution} label="prices and availability" />
      <div className="flex justify-between text-lg font-medium" role="status" aria-atomic="true">
        <span className="sr-only">{itemCount} in cart. </span>
        <span>Subtotal</span>
        <span className="tabular-nums">{subtotal === null ? "Pending" : formatPrice(subtotal)}</span>
      </div>
      {state === "ready" ? (
        <Link to="/checkout" onClick={onClose}
          className="mt-3 flex min-h-12 w-full items-center justify-center bg-ink px-4 font-medium text-ivory hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory">
          Checkout
        </Link>
      ) : (
        <button type="button" disabled className="mt-3 min-h-12 w-full bg-limestone px-4 text-graphite">
          Checkout
        </button>
      )}
      {state === "blocked" && (
        <p role="status" className="mt-3 text-sm text-brick">
          Remove unavailable items or reduce their quantity to check out.
        </p>
      )}
      {onClose && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
          <Link to="/cart" onClick={onClose}
            className="flex min-h-11 items-center underline underline-offset-4">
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
