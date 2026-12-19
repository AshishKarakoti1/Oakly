import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PiSlidersHorizontal, PiX } from "react-icons/pi";
import FilterDrawer from "./FilterDrawer";
import { activeFilters, changeFilter, clearFilters } from "./filterOptions";
import { readFilters } from "../../services/catalogueFilters";
const sortOptions = [
  ["featured", "Featured"],
  ["bestsellers", "Bestsellers"],
  ["newest", "Newest arrivals"],
  ["price-asc", "Price: Low to high"],
  ["price-desc", "Price: High to low"],
];

const CatalogueToolbar = ({ count, sort, onSortChange, category, subcategory }) => {
  const [open, setOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const items = activeFilters(readFilters(params));

  function apply(next, slug) {
    setOpen(false);
    navigate({ pathname: slug ? "/shop/" + slug : next.get("q") ? "/search" : "/shop", search: next.toString() });
  }

  return (
    <>
  <div className="flex flex-wrap items-center justify-between gap-x-3 py-2 md:py-3">
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
      className="type-nav flex min-h-11 items-center gap-2">
      <PiSlidersHorizontal size={19} aria-hidden="true" />
      Filters{items.length > 0 && " (" + items.length + ")"}
    </button>
    <p role="status" aria-atomic="true" className="type-utility text-graphite max-sm:order-last max-sm:w-full max-sm:pb-2">
      {count != null && count + (count === 1 ? " product" : " products")}
    </p>

    <label className="type-nav ml-auto flex items-center gap-2">
      <span className="text-graphite max-sm:sr-only">Sort by</span>
      <select
        value={sort}
        onChange={(event) => onSortChange(event.target.value)}
        className="min-h-11 cursor-pointer border-none bg-ivory text-ink outline-none focus:outline-none focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
      >
        {sortOptions.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  </div>
      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pb-5">
          {items.map(([key, value, label]) => (
            <button type="button" key={key + label} aria-label={"Remove " + label}
              className="flex min-h-10 items-center gap-2 bg-limestone px-3 text-sm capitalize hover:bg-warm-grey"
              onClick={() => setParams(changeFilter(params, key, value, false))}>
              {label} <PiX aria-hidden="true" />
            </button>
          ))}
          <button type="button" className="min-h-10 px-2 text-sm underline underline-offset-4"
            onClick={() => setParams(clearFilters(params))}>Clear all</button>
        </div>
      )}
      {open && (
        <FilterDrawer params={params} category={category} subcategory={subcategory}
          onClose={() => setOpen(false)} onApply={apply} />
      )}
    </>
  );
};

export default CatalogueToolbar;

