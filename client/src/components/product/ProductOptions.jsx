import ColorSwatches from "./ColorSwatches";

const optionTypes = [
  { key: "upholstery", label: "Upholstery" },
  { key: "size", label: "Size" },
  { key: "capacity", label: "Seating capacity" },
];

export default function ProductOptions({ product, variant, onSelect }) {
  const { variants, materials } = product;
  const option = optionTypes.find(({ key }) => variant[key] != null);
  const finishLabel = materials.some((m) =>
    ["fabric", "cotton", "wool"].includes(m)
  ) ? "Colour" : "Finish";

  // Change one dimension at a time. Each control points to a real variant ID.
  const finishes = option
    ? variants.filter((item) => item[option.key] === variant[option.key])
    : variants;
  const choices = option
    ? variants.filter((item) => item.name === variant.name)
    : [];

  return (
    <div className="mt-8 space-y-7 border-t border-warm-grey pt-6">
      <div>
        <p className="mb-3 flex flex-wrap items-baseline gap-x-3">
          <span className="type-utility">{finishLabel}</span>
          <span className="type-body">{variant.name}</span>
        </p>
        <ColorSwatches
          large
          variants={finishes}
          productName={product.name}
          selectedVariantId={variant.id}
          onSelect={onSelect}
        />
      </div>

      {option && (
        <fieldset className="min-w-0">
          <legend className="type-utility mb-3">{option.label}</legend>
          <div className="grid grid-cols-2 gap-2">
            {choices.map((item) => {
              const selected = item.id === variant.id;
              const soldOut = item.stock === 0;
              const label = option.key === "capacity"
                ? item.capacity + " seater"
                : item[option.key];

              return (
                <button
                  key={item[option.key]}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(item.id)}
                  className={`min-h-12 border px-2 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none md:text-base ${
                    selected
                      ? "border-ink bg-limestone"
                      : "border-warm-grey hover:border-graphite"
                  }`}
                >
                  <span className={soldOut ? "line-through" : undefined}>
                    {label}
                  </span>
                  {soldOut && <span className="sr-only"> — Sold out</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
