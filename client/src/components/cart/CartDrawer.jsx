import ShoppingNotice from "../common/ShoppingNotice";
import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { PiX } from "react-icons/pi";
import { useCart } from "../../hooks/useCart";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";

export default function CartDrawer({ opener, onClose }) {
  const { lines, itemCount, ready, busy } = useCart();
  const ref = useRef(null);
  const location = useLocation();
  const initialKey = useRef(location.key);

  useLayoutEffect(() => {
    if (initialKey.current !== location.key) onClose();
  }, [location.key, onClose]);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();

    return () => {
      dialog.close();
      document.body.style.overflow = previous;
      // The final available unit disables the original purchase button.
      const target = opener.isConnected && !opener.disabled
        ? opener
        : document.getElementById("header-cart");
      target?.focus({ preventScroll: true });
    };
  }, [opener]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="cart-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-ink backdrop:bg-black/30"
    >
      <div className="ml-auto overscroll-contain flex h-full w-full flex-col overflow-y-auto bg-ivory md:w-[460px]">
        <div className="sticky top-0 z-10 bg-ivory flex shrink-0 items-center justify-between border-b border-warm-grey px-5 py-3 md:px-6">
          <h2 id="cart-title" className="type-h3">Shopping Cart ({itemCount})</h2>
          <button type="button" aria-label="Close cart" onClick={onClose}
            className="grid size-11 shrink-0 place-items-center hover:opacity-60">
            <PiX size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [@media(max-height:480px)]:flex-none [@media(max-height:480px)]:overflow-visible px-5 md:px-6"
          data-cart-list role="region" aria-label="Cart contents" tabIndex={0}>
          <ShoppingNotice inline />
          {!ready || (busy && !lines.length) ? (
            <p className="py-10 text-center" role="status">Checking your cart...</p>
          ) : lines.length === 0 ? (
            <div className="my-auto py-10 text-center">
              <p role="status" className="text-2xl tracking-tight">Your cart is empty.</p>
              <p className="mt-2 text-graphite">Explore furniture and objects for your home.</p>
            </div>
          ) : (
            <ul className="divide-y divide-warm-grey">
              {lines.map((line) => (
                <CartItem key={line.productId + ":" + line.variantId} line={line} />
              ))}
            </ul>
          )}
        </div>

        <div className="shrink-0 border-t border-warm-grey px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6">
          {lines.length ? (
            <CartSummary onClose={onClose} />
          ) : (
            <button type="button" onClick={onClose}
              className="min-h-14 w-full bg-ink px-4 font-medium text-ivory hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory">
              Continue Shopping
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
