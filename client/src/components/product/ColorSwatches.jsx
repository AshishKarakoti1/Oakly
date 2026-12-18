const ColorSwatches = ({
  variants,
  selectedVariantId,
  onSelect,
  productName,
}) => {
  return (
    <div
      role="group"
      aria-label={`${productName} finishes`}
      className="flex flex-wrap items-center gap-1"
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
            className="flex size-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span
              className={`relative flex size-5 items-center justify-center rounded-full border transition-colors duration-200 motion-reduce:transition-none ${
                isSelected
                  ? "border-ink"
                  : "border-transparent hover:border-graphite"
              }`}
            >
              {/* Finish colour */}

              <span
                className="size-3.5 rounded-full"
                style={{ backgroundColor: variant.color }}
              />

              {/* Unavailable finish indicator */}

              {isOutOfStock && (
                <span
                  aria-hidden="true"
                  className="absolute h-px w-4 -rotate-45 bg-ink ring-1 ring-ivory"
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