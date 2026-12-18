const ColorSwatches = ({
  variants,
  selectedIndex,
  onSelect,
}) => {
  return (
    <div
      role="group"
      aria-label="Available finishes"
      className="flex flex-wrap items-center gap-1"
    >
      {variants.map((variant, index) => {
        const isSelected = selectedIndex === index;

        return (
          <button
            key={variant.name}
            type="button"
            title={variant.name}
            aria-label={variant.name}
            aria-pressed={isSelected}
            onClick={() => onSelect(index)}
            className="flex size-7 items-center justify-center"
          >
            <span
              className={`flex size-5 items-center justify-center rounded-full border transition-colors duration-200 ${
                isSelected
                  ? "border-ink"
                  : "border-transparent hover:border-graphite"
              }`}
            >
              <span
                className="size-3.5 rounded-full"
                style={{ backgroundColor: variant.color }}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default ColorSwatches;