import { Link } from "react-router-dom";
import { useCart } from "../../hooks/useCart";
import { describeVariant } from "../../services/products";
import { formatPrice } from "../../utils/formatPrice";
import StoreImage from "../common/StoreImage";
import QuantitySelector from "../product/QuantitySelector";

export default function CartItem({ line }) {
  const { busy, setQuantity, removeFromCart } = useCart();
  const { product, variant, quantity, available, lineTotal } = line;
  function handleRemove(event) {
    const row = event.currentTarget.closest("li");
    const neighbor = row.nextElementSibling ?? row.previousElementSibling;
    const target = neighbor?.querySelector("a, button") ?? row.closest("[data-cart-list]");
    target?.focus({ preventScroll: !neighbor });
    removeFromCart(line.productId, line.variantId);
  }

  if (line.unresolved) {
    return (
      <li className="py-5">
        <p className="type-product break-words">{line.variantId}</p>
        <p className="mt-2 text-sm text-graphite">
          {line.status === "unavailable" && "Unavailable. Excluded from subtotal. "}Quantity: {quantity}.
        </p>
        <button type="button" disabled={busy} onClick={handleRemove} aria-label={"Remove " + line.variantId}
          className="min-h-11 text-sm underline underline-offset-4">
          Remove
        </button>
      </li>
    );
  }

  const configuration = describeVariant(variant);
  const name = product.name + ", " + configuration;

  return (
    <li className="flex gap-3 py-5 md:gap-4 md:py-6">
      <div className="w-20 shrink-0 md:w-28">
        <StoreImage src={variant.image} label="Product" className="aspect-square w-full" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <h3 className="text-lg font-medium leading-tight">
            <Link className="hover:underline underline-offset-4"
              to={`/products/${product.slug}?variant=${encodeURIComponent(variant.id)}`}
              aria-label={name}>
              {product.name}
            </Link>
          </h3>
          {available && <span className="tabular-nums">{formatPrice(lineTotal)}</span>}
        </div>
        <p className="mt-1 text-sm text-graphite">{configuration}</p>
        {!available ? (
          <p className="mt-2 text-sm text-brick">Unavailable · Excluded from subtotal</p>
        ) : quantity === variant.stock && (
          <p className="mt-2 text-sm text-graphite">Stock limit reached</p>
        )}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2">
          {!available && variant.stock > 0 && (
            <button type="button" disabled={busy} className="min-h-11 underline"
              onClick={() => setQuantity(product.id, variant.id, variant.stock)}>
              Reduce to {variant.stock} in stock
            </button>
          )}
          {available && (
            <QuantitySelector
              disabled={busy}
              itemName={name}
              quantity={quantity}
              stock={variant.stock}
              onChange={(value) => setQuantity(product.id, variant.id, value)}
            />
          )}
          <button type="button" disabled={busy} onClick={handleRemove} aria-label={"Remove " + name}
            className="min-h-11 min-w-11 text-sm text-graphite underline underline-offset-4 hover:text-ink">
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
