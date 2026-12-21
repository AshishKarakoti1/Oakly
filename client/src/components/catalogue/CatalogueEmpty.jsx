import { Link, useSearchParams } from "react-router-dom";
import { useListing } from "../../hooks/useCatalogue";
import { readFilters } from "../../services/catalogueFilters";
import { activeFilters, clearFilters } from "./filterOptions";

export default function CatalogueEmpty({ prompt, category, subcategory }) {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const query = filters.query;
  const cleared = clearFilters(params);
  const checkFilters = !prompt && activeFilters(filters).length > 0;
  const withoutFilters = readFilters(cleared);
  const local = useListing(checkFilters ? {
    category, subcategory, filters: withoutFilters, limit: 1,
  } : null);
  const canClear = checkFilters && (local.data?.meta.total > 0 || Boolean(local.error));
  const other = useListing(!prompt && query && category && !local.loading && !canClear
    ? { filters: withoutFilters, limit: 1 } : null);
  if (local.loading || other.loading) {
    return <p role="status" className="py-8 text-graphite">Checking other matches...</p>;
  }

  let title = "No products here yet";
  let message = "Browse the full catalogue to explore other collections.";
  let action = "Shop all";
  let path = "/shop";

  if (!prompt && !query && !category && !subcategory && !canClear) {
    title = "Our collection is coming soon";
    message = "Check back soon for furniture and home accessories.";
    action = "Back to home";
    path = "/";
  } else if (prompt) {
    title = "What are you looking for?";
    message = "Try a product, finish or material.";
  } else if (canClear) {
    title = "No products match these filters";
    message = query
      ? "Clear your filters to see matches for “" + query + "”."
      : "Try a wider price range or remove a colour or material.";
  } else if (query) {
    title = "No results for “" + query + "”";
    message = "Check the spelling or try a broader term, like “chair” or “oak”.";
    const acrossCategories = new URLSearchParams(cleared);
    if (other.data?.meta.total > 0) {
      message = "This search has matches in other categories.";
      action = "Search all categories";
      path = "/search?" + acrossCategories;
    }
  }

  return (
    <section aria-labelledby="empty-title" className="mx-auto max-w-xl py-12 text-center md:py-16">
      <div role="status" aria-atomic="true">
        <h2 id="empty-title" className="type-h2 [overflow-wrap:anywhere]">{title}</h2>
        <p className="type-body mt-3 text-graphite [overflow-wrap:anywhere]">{message}</p>
      </div>
      {prompt && (
        <div className="mt-4 flex flex-wrap justify-center gap-x-6">
          {["Lounge chair", "Walnut", "Table lamp"].map((term) => (
            <Link key={term} className="inline-flex min-h-11 items-center underline underline-offset-4"
              to={"/search?" + new URLSearchParams({ q: term })}>{term}</Link>
          ))}
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
        {canClear && (
          <button type="button" className="type-nav min-h-12 bg-ink px-6 text-ivory hover:bg-graphite"
            onClick={() => setParams(cleared)}>Clear filters</button>
        )}
        <Link className="type-nav inline-flex min-h-11 items-center underline underline-offset-4"
          to={path}>{action}</Link>
      </div>
    </section>
  );
}
