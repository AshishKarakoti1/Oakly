import { describeVariant, getVariantPrice } from "../../services/products.js";
import { useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PiX } from "react-icons/pi";
import { useCategories, useListing } from "../../hooks/useCatalogue";
import RequestStatus from "./RequestStatus";
import { formatPrice } from "../../utils/formatPrice";
import Container from "../layout/Container";
import StoreImage from "../common/StoreImage";
import SearchForm from "./SearchForm";

export default function SearchOverlay({ onClose }) {
  const dialog = useRef(null);
  const [params] = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");
  const query = value.trim();
  const search = new URLSearchParams({ q: query });
  const groups = useCategories();
  const categories = groups.data ?? [];
  const results = useListing(query ? { filters: { query }, limit: 6 } : null, 250);
  const matches = results.data?.data ?? [];
  const total = results.data?.meta.total;

  useLayoutEffect(() => {
    const node = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    node.querySelector("input").focus();
    return () => {
      node.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="search-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-ivory p-0 text-ink"
    >
      <Container className="mx-auto max-w-6xl pb-12 pt-5 md:pt-10">
        <div className="mb-8 flex items-center justify-between md:mb-12">
          <h2 id="search-title" className="type-utility">
            Search Oakly
          </h2>
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="flex size-11 items-center justify-center"
          >
            <PiX size={26} aria-hidden="true" />
          </button>
        </div>
        <SearchForm value={value} onChange={setValue} />
        <p role="status" className="type-utility mb-5 mt-10 text-graphite">
          {!query
            ? "Shop by category"
            : results.loading || results.error ? null
            : total === 0
              ? "No matches. Try a different term or browse a category."
              : total === 1
                ? "1 product"
                : total + " products"}
        </p>
        {results.loading || results.error ? (
          <RequestStatus state={results} label="search results" />
        ) : (!query || !matches.length) && !groups.data ? (
          <RequestStatus state={groups} label="categories" />
        ) : !query || matches.length === 0 ? (
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            {categories.map(({ slug, name }) => (
              <Link
                key={slug}
                to={"/shop/" + slug}
                className="type-product hover:underline"
              >
                {name}
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid gap-x-10 gap-y-4 md:grid-cols-2">
            {matches.slice(0, 6).map((product) => {
              const finish = product.variants.find(
                (v) => v.id === product.initialVariantId,
              );
              return (
                <Link
                  key={product.id}
                  className="group flex items-center gap-4"
                  to={
                    "/products/" +
                    product.slug +
                    "?variant=" +
                    encodeURIComponent(finish.id)
                  }
                >
                  <StoreImage
                    src={finish.image}
                    alt=""
                    label=""
                    variant="light"
                    className="h-25 w-20 shrink-0 object-cover"
                  />
                  <div>
                    <p className="type-product group-hover:underline">
                      {product.name}
                    </p>
                    <p className="text-sm text-graphite">
                      {describeVariant(finish)}
                      {!finish.stock && " · Sold out"}
                    </p>
                    <p className="text-sm">{formatPrice(getVariantPrice(product, finish))}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
        {matches.length > 0 && (
          <Link
            className="mt-8 inline-block py-3 underline underline-offset-4"
            to={"/search?" + search.toString()}
          >
            View all results
          </Link>
        )}
      </Container>
    </dialog>
  );
}
