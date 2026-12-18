const ColorSwatches = ({
  variants,
  selectedVariantId,
  onSelect,
  productName,
  large = false,
}) => {
  return (
    <div
      role="group"
      aria-label={`${productName} finishes`}
      className={`flex flex-wrap items-center ${large ? "gap-2" : "gap-1"}`}
    >
      {variants.map((variant) => {
        const isSelected = selectedVariantId === variant.id;
        const isOutOfStock = variant.stock === 0;

        const label = isOutOfStock
          ? `${variant.name} — Sold out`
          : variant.name;

        return (
          <button
            key={variant.id}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={isSelected}
            onClick={() => onSelect(variant.id)}
            className={`flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ink ${
              large ? "size-11 focus-visible:-outline-offset-2" : "size-7 focus-visible:outline-offset-2"
            }`}
          >
            <span
              className={`relative flex ${large ? "size-full" : "size-5"} items-center justify-center rounded-full border transition-colors duration-200 motion-reduce:transition-none ${
                isSelected
                  ? "border-ink"
                  : "border-transparent hover:border-graphite"
              }`}
            >
              {/* Finish colour */}

              <span
                className={`rounded-full ${large ? "size-8" : "size-3.5"}`}
                style={{ backgroundColor: variant.color }}
              />

              {/* Unavailable finish indicator */}

              {isOutOfStock && (
                <span
                  aria-hidden="true"
                  className={`absolute h-px -rotate-45 bg-ink ring-1 ring-ivory ${large ? "w-9" : "w-4"}`}
                />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default ColorSwatches;