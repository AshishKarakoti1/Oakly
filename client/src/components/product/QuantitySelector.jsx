import { PiMinus, PiPlus } from "react-icons/pi";

export default function QuantitySelector({ quantity, stock, onChange, itemName, disabled = false }) {
  const suffix = itemName ? " for " + itemName : "";

  // Keep keyboard focus on a control when its limit is reached.
  function changeBy(delta) {
    const next = quantity + delta;
    if (!disabled && next >= 1 && next <= stock) onChange(next);
  }

  return (
    <div
      role="group"
      aria-label="Quantity"
      className="inline-flex items-center border border-warm-grey"
    >
      <button
        type="button"
        aria-label={"Decrease quantity" + suffix}
        aria-disabled={disabled || quantity <= 1}
        onClick={() => changeBy(-1)}
        className="grid size-11 place-items-center aria-[disabled=false]:hover:bg-limestone focus-visible:-outline-offset-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
      >
        <PiMinus aria-hidden="true" size={17} />
      </button>
      <output aria-label={"Selected quantity" + suffix} className="w-9 text-center tabular-nums">
        {quantity}
      </output>
      <button
        type="button"
        aria-label={"Increase quantity" + suffix}
        aria-disabled={disabled || quantity >= stock}
        onClick={() => changeBy(1)}
        className="grid size-11 place-items-center aria-[disabled=false]:hover:bg-limestone focus-visible:-outline-offset-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
      >
        <PiPlus aria-hidden="true" size={17} />
      </button>
    </div>
  );
}
