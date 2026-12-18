import { PiMinus, PiPlus } from "react-icons/pi";

export default function QuantitySelector({ quantity, stock, onChange }) {
  return (
    <div
      role="group"
      aria-label="Quantity"
      className="inline-flex items-center border border-warm-grey"
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={quantity <= 1}
        onClick={() => onChange(Math.max(1, quantity - 1))}
        className="grid size-11 place-items-center enabled:hover:bg-limestone focus-visible:-outline-offset-2 disabled:opacity-40"
      >
        <PiMinus aria-hidden="true" size={17} />
      </button>
      <output aria-label="Selected quantity" className="w-9 text-center tabular-nums">
        {quantity}
      </output>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={quantity >= stock}
        onClick={() => onChange(Math.min(stock, quantity + 1))}
        className="grid size-11 place-items-center enabled:hover:bg-limestone focus-visible:-outline-offset-2 disabled:opacity-40"
      >
        <PiPlus aria-hidden="true" size={17} />
      </button>
    </div>
  );
}
