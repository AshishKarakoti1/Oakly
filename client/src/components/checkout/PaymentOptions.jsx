import { PiMoney, PiCreditCard } from "react-icons/pi";
import { formatPrice } from "../../utils/formatPrice";
import { paymentChoice } from "../../utils/paymentChoice";

const methods = [
  { value: "simulated", title: "Online payment", icon: PiCreditCard, hint: "Simulate a payment without entering card or UPI details." },
  { value: "cod", title: "Cash on delivery", icon: PiMoney, hint: "Simulate paying the full amount on delivery." },
];

export default function PaymentOptions({ total, payment, onChange }) {
  const online = payment?.paymentMethod === "simulated";
  const amount = formatPrice(total);
  return (
    <section aria-labelledby="payment" className="mt-8 border-t border-warm-grey pt-6">
      <h2 id="payment" className="type-h3">Payment</h2>
      <p className="mt-2 text-sm text-graphite">Demo checkout. No money will be collected.</p>
      <fieldset className="mt-5 min-w-0">
        <legend className="sr-only">Choose a payment method</legend>
        {methods.map(({ value, title, hint, icon: Icon }) => {
          const selected = payment?.paymentMethod === value;
          return (
            <label key={value} className={`relative flex cursor-pointer items-start gap-3 border p-4 last:-mt-px focus-within:z-20 focus-within:outline-2 focus-within:outline-ink md:gap-4 md:p-5
              ${selected ? "z-10 border-ink bg-limestone" : "border-warm-grey"}`}>
              <input type="radio" name="paymentMethod" value={value} checked={selected}
                onChange={() => onChange(paymentChoice(value))}
                className="mt-1 size-4 shrink-0 accent-ink" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{title}</span>
                <span className="mt-1 block text-sm text-graphite">{hint}</span>
              </span>
              <Icon size={24} aria-hidden="true" className="shrink-0" />
            </label>
          );
        })}
      </fieldset>

      {online && (
        <fieldset className="mt-6">
          <legend className="type-nav font-medium">Simulated payment outcome</legend>
          <div className="flex flex-wrap gap-x-7">
            {["success", "failure"].map((outcome) => (
              <label key={outcome} className="flex min-h-12 cursor-pointer items-center gap-2">
                <input type="radio" name="outcome" value={outcome} className="size-4 accent-ink"
                  checked={payment.simulateFailure === (outcome === "failure")}
                  onChange={() => onChange(paymentChoice("simulated", outcome))} />
                {outcome === "success" ? "Success" : "Failure"}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div role="status" aria-atomic="true" className="mt-5 text-sm">
        {payment && (
          <div className="border-t border-warm-grey pt-5">
            <p className="flex items-baseline justify-between gap-3 text-lg font-medium">
              <span>{online ? "Simulated amount" : "Due on delivery"}</span>
              <span className="tabular-nums">{amount}</span>
            </p>
            <p className={payment.simulateFailure ? "mt-2 text-brick" : "mt-2 text-graphite"}>
              {payment.simulateFailure
                ? "This simulation will decline the payment and keep your cart intact."
                : "This demo saves an order and updates stock. No real payment or delivery occurs."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
