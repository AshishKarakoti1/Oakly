import { useState } from "react";
import { PiCaretDown } from "react-icons/pi";
import StoreImage from "../common/StoreImage";
import { formatPrice } from "../../utils/formatPrice";

export default function CheckoutSummary({ preview, inline = false }) {
  const [open, setOpen] = useState(false);
  const { items, subtotal, shipping, total } = preview;
  const count = items.reduce((n, item) => n + item.quantity, 0);
  return (
    <aside aria-label="Order summary" className={inline ? "mt-8 min-w-0 border-t border-warm-grey pt-6" : "min-w-0 border-t border-warm-grey lg:sticky lg:top-8 lg:col-start-2 lg:row-start-1 lg:pt-6"}>
      <h2 className={inline ? "type-h3" : "type-h3 hidden lg:block"}>Order summary ({count})</h2>
      {!inline && <button type="button" className="flex min-h-16 w-full items-center gap-2 text-left font-medium lg:hidden"
        onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="order-items">
        Order summary ({count})
        <PiCaretDown aria-hidden="true" className={inline || open ? "rotate-180" : ""} />
        <span className="ml-auto tabular-nums">{formatPrice(total)}</span>
      </button>}
      <div id="order-items" className={inline || open ? "pb-5 lg:pb-0" : "hidden lg:block"}>
        <ul tabIndex={inline ? undefined : 0} aria-label="Products in your order"
          className={inline ? "mt-2 divide-y divide-warm-grey border-b border-warm-grey" : "divide-y divide-warm-grey border-b border-warm-grey lg:mt-2 lg:max-h-[45dvh] lg:overflow-y-auto lg:pr-2"}>
          {items.map((item) => (
            <li key={item.variantId} className="flex items-start gap-3 py-5 md:gap-4">
              <div className="w-16 shrink-0 md:w-20">
                <StoreImage src={item.image} label="Product" className="aspect-square w-full" />
              </div>
              <div className="min-w-0 flex-1 break-words">
                <p className="font-medium">{item.productName}</p>
                <p className="mt-1 text-sm text-graphite">
                  {[item.variantName, item.size, item.upholstery, item.capacity && item.capacity + " seats"].filter(Boolean).join(" · ")}
                </p>
                <p className="mt-1 text-sm text-graphite">Qty {item.quantity}</p>
              </div>
              <span className="tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-3 tabular-nums">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Standard delivery</dt><dd>{shipping ? formatPrice(shipping) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-warm-grey pt-5 text-xl font-medium">
            <dt>Total</dt><dd>{formatPrice(total)}</dd>
          </div>
        </dl>
        <p className="mt-1 text-sm text-graphite">Taxes included</p>
      </div>
    </aside>
  );
}
