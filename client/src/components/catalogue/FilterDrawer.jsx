import { useLayoutEffect, useRef, useState } from "react";
import { PiX, PiPlus, PiMinus } from "react-icons/pi";
import { useCategories, useListing } from "../../hooks/useCatalogue";

import { readFilters } from "../../services/catalogueFilters";
import { changeFilter, clearFilters, colors, materials, prices, priceLabel } from "./filterOptions";

function Group({ title, children }) {
  return (
    <details className="group border-b border-warm-grey">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between text-lg [&::-webkit-details-marker]:hidden">
        {title}
        <PiPlus aria-hidden="true" className="group-open:hidden" />
        <PiMinus aria-hidden="true" className="hidden group-open:block" />
      </summary>
      <fieldset className="pb-4">
        <legend className="sr-only">{title}</legend>
        {children}
      </fieldset>
    </details>
  );
}

function Choice({ label, ...props }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 capitalize">
      <input type="checkbox" className="size-4 accent-ink" {...props} />
      {label}
    </label>
  );
}

export default function FilterDrawer({ params, category, subcategory, onClose, onApply }) {
  const ref = useRef(null);
  const [draft, setDraft] = useState(() => new URLSearchParams(params));
  const [section, setSection] = useState(subcategory ?? category);
  const filters = readFilters(draft);
  const child = section === subcategory ? subcategory : undefined;
  const categories = useCategories().data;
  const preview = useListing({
    category: child ? category : section, subcategory: child, filters, limit: 1,
  }, 180);
  const count = preview.data?.meta.total;
  const { minPrice, maxPrice } = filters;
  const ranges = [...prices];
  if (!prices.some(([min, max]) => min === minPrice && max === maxPrice)) {
    ranges.push([minPrice, maxPrice, priceLabel(minPrice, maxPrice)]);
  }

  useLayoutEffect(() => {
    const dialog = ref.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
    };
  }, []);

  function update(key, value, checked) {
    setDraft((current) => changeFilter(current, key, value, checked));
  }

  return (
    <dialog ref={ref} aria-labelledby="filter-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-ink backdrop:bg-black/30">
      <div className="ml-auto flex h-full w-full flex-col bg-ivory md:w-[420px]">
        <div className="flex shrink-0 items-center justify-between border-b border-warm-grey px-6 py-3">
          <h2 id="filter-title" className="type-h3">Filters</h2>
          <button type="button" aria-label="Close filters" onClick={onClose}
            className="flex size-11 items-center justify-center">
            <PiX size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
          <Group title="Category">
            <Choice type="radio" name="category" label="All products"
              checked={!section} onChange={() => setSection(undefined)} />
            {subcategory && <Choice type="radio" name="category" label={subcategory.replaceAll("-", " ")} checked={Boolean(child)} onChange={() => setSection(subcategory)} />}
            {categories.map(({ slug, name }) => (
              <Choice key={slug} type="radio" name="category" label={name}
                checked={section === slug && !child} onChange={() => setSection(slug)} />
            ))}
          </Group>
          <Group title="Price">
            {ranges.map(([min, max, label]) => (
              <Choice key={label} type="radio" name="price" label={label}
                checked={minPrice === min && maxPrice === max}
                onChange={() => update("price", [min, max])} />
            ))}
          </Group>
          <Group title="Colour">
            {colors.map((color) => (
              <Choice key={color} label={color} checked={filters.colors.includes(color)}
                onChange={(e) => update("color", color, e.target.checked)} />
            ))}
          </Group>
          <Group title="Material">
            {materials.map((material) => (
              <Choice key={material} label={material} checked={filters.materials.includes(material)}
                onChange={(e) => update("material", material, e.target.checked)} />
            ))}
          </Group>
          <Group title="Availability">
            <Choice label="In stock" checked={filters.inStock}
              onChange={(e) => update("inStock", "true", e.target.checked)} />
          </Group>
        </div>
        <div className="flex shrink-0 items-center gap-5 border-t border-warm-grey p-6">
          <button type="button" className="min-h-11 underline underline-offset-4"
            onClick={() => setDraft(clearFilters(draft))}>Clear all</button>
          <button type="button" className="min-h-12 flex-1 bg-ink px-2 text-ivory hover:bg-graphite"
            onClick={() => onApply(draft, child ?? section)}>
            <span aria-live="polite" aria-atomic="true">
              {count == null ? "Apply filters" : "Show " + count + (count === 1 ? " product" : " products")}
            </span>
          </button>
        </div>
      </div>
    </dialog>
  );
}

