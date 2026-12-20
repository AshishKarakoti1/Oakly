import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { PiArrowUpRight, PiMagnifyingGlass } from "react-icons/pi";
import { useCategories, useRequest } from "../hooks/useCatalogue";
import { changeVisibility, loadProducts, productQuery, productsPage, pageCorrection } from "../services/api/adminProducts";
import { formatPrice } from "../utils/formatPrice";

const field = "h-12 w-full min-w-0 border border-warm-grey bg-transparent px-3 text-base";
const button = "min-h-11 underline underline-offset-4 disabled:opacity-50";
const primary = "min-h-12 bg-ink px-6 text-ivory disabled:opacity-60";
const label = "font-mono text-[11px] uppercase tracking-wider text-graphite";
const columns = "lg:grid-cols-[minmax(0,2fr)_1.4fr_0.7fr_0.8fr_8rem]";

function ProductRow({ item, category, choose }) {
  const { search } = useLocation();
  const price = item.minPrice === item.maxPrice ? formatPrice(item.minPrice) :
    [item.minPrice, item.maxPrice].map(formatPrice).join(" – ");
  const action = item.isActive ? "Archive" : "Restore";
  return (
    <li className={"grid grid-cols-2 items-center gap-3 border-b border-warm-grey py-5 text-sm " + columns}>
      <div className="col-span-2 min-w-0 [overflow-wrap:anywhere] lg:col-span-1">
        {item.isActive ? (
          <Link className="inline-flex items-center gap-2 text-base font-medium hover:underline" to={"/products/" + item.slug}>
            {item.name}<PiArrowUpRight className="shrink-0" aria-hidden="true" />
          </Link>
        ) : <p className="text-base font-medium">{item.name}</p>}
        <p className="mt-1 text-graphite">{category} &middot; {item.variantCount} {item.variantCount === 1 ? "variant" : "variants"}</p>
      </div>
      <p className="tabular-nums"><span className="sr-only">Price </span>{price}</p>
      <p className={"text-right tabular-nums lg:text-left " + (item.stock ? "" : "text-brick")}>
        {item.stock} <span className="lg:sr-only">in stock</span>
      </p>
      <p className={item.isActive ? "text-ink" : "text-graphite"}>{item.isActive ? "Active" : "Archived"}</p>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link className="inline-flex min-h-11 items-center underline underline-offset-4" aria-label={"Edit " + item.name}
          to={"/admin/products/" + item.id + "/edit" + search}>Edit</Link>
        <button className={button + " justify-self-end"} onClick={() => choose(item)}
        aria-label={action + " " + item.name}>{action}</button></div>
    </li>
  );
}

export default function AdminProducts() {
  const [search, setSearch] = useSearchParams();
  const params = productQuery(search);
  const key = params.toString();
  const categories = useCategories();
  const groups = categories.data ?? [];
  const { data, loading, error, retry } = useRequest(loadProducts, key);
  const dialog = useRef(null);
  const notice = useRef(null);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.savedProduct ? location.state.savedProduct + " saved." : "");

  function apply(event) {
    event.preventDefault();
    setMessage("");
    setSearch(productQuery(new FormData(event.currentTarget)));
  }

  function choose(item) {
    setSelected(item);

  }

  useEffect(() => {
    if (selected) dialog.current.showModal();
  }, [selected]);

  async function confirm() {
    if (!selected || busy) return;
    setBusy(true);
    try {
      await changeVisibility(selected);
      setMessage(selected.name + (selected.isActive ? " archived." : " restored."));
    } catch (err) {
      setMessage(err.status === 409 ? "Product changed since you opened this page. Review the latest version." :
        "Could not confirm the change. Check the refreshed list before trying again.");
    } finally {
      dialog.current?.close();
      requestAnimationFrame(() => notice.current?.focus());
      setBusy(false);
      retry();
    }
  }

  const correction = data && pageCorrection(params, data);
  if (correction) return <Navigate replace to={correction} />;
  return (
    <>
      <div className="mb-5 flex justify-end">
        <Link className={primary + " inline-flex items-center"} to={"/admin/products/new?" + key}>+ New product</Link>
      </div>
      <form key={key} onSubmit={apply} role="search" aria-label="Products"
        className="grid grid-cols-2 gap-3 border-t border-ink py-5 xl:grid-cols-[2fr_1fr_1fr_auto_auto]">
        <label className="relative col-span-2 xl:col-span-1">
          <span className="sr-only">Product name, slug or ID</span>
          <PiMagnifyingGlass className="absolute left-3 top-4" aria-hidden="true" />
          <input type="search" name="q" maxLength={100} defaultValue={params.get("q") ?? ""}
            className={field + " pl-10"} placeholder="Search products or IDs" />
        </label>
        <select name="category" aria-label="Category" className={field} defaultValue={params.get("category") ?? ""}>
          <option value="">All categories</option>
          {params.has("category") && !groups.some(g => g.slug === params.get("category")) &&
            <option value={params.get("category")}>{params.get("category")}</option>}
          {groups.map(g => <option key={g.slug} value={g.slug}>{g.name}</option>)}
        </select>
        <select name="status" aria-label="Visibility" className={field} defaultValue={params.get("status") ?? ""}>
          <option value="">All statuses</option><option value="active">Active</option><option value="archived">Archived</option>
        </select>
        <button className={primary}>Apply</button>
        <button type="button" className={button} onClick={e => {
          e.currentTarget.form.reset();
          setSearch({});
          setMessage("");
        }}>Reset</button>
      </form>
      {categories.error && <button className={button} onClick={categories.retry}>Retry loading categories</button>}
      <p role="status" tabIndex={-1} ref={notice} className="mb-4 text-sm">{message}</p>
      {loading && <p role="status">Loading products...</p>}
      {error && <div role="alert">
        {[401,403].includes(error.status) ? <button className={button} onClick={() => window.location.reload()}>Check admin access again</button> :
          <><p>Could not load products.</p><button className={button} onClick={retry}>Try again</button></>}
      </div>}
      {data && <>
        <p className="mb-4 text-graphite" role="status">{data.total} {data.total === 1 ? "product" : "products"}</p>
        {data.total === 0 ? <p>No products found. Try changing the filters.</p> : <>
          <div aria-hidden="true" className={"hidden gap-3 border-y border-warm-grey py-3 lg:grid " + label + " " + columns}>
            <span>Product</span><span>Price</span><span>Stock</span><span>Status</span><span className="text-right">Action</span>
          </div>
          <ul aria-label="Products">
            {data.items.map(item => <ProductRow key={item.id} item={item} choose={choose}
              category={groups.find(g => g.slug === item.category)?.name ?? item.category} />)}
          </ul>
          {data.totalPages > 1 && <nav aria-label="Product pages" className="flex items-center justify-between py-6 text-sm">
            <span>{data.page > 1 && <Link className={button + " inline-flex items-center"} to={productsPage(params, data.page - 1)}>Previous</Link>}</span>
            <span>Page {data.page} of {data.totalPages}</span>
            <span>{data.page < data.totalPages && <Link className={button + " inline-flex items-center"} to={productsPage(params, data.page + 1)}>Next</Link>}</span>
          </nav>}
        </>}
      </>}
      <dialog ref={dialog} onClose={() => setSelected(null)} aria-labelledby="visibility-title" aria-describedby="visibility-description"
        onCancel={event => { if (busy) event.preventDefault(); }}
        className="m-auto w-[min(90vw,28rem)] bg-ivory p-7 text-ink backdrop:bg-black/40">
        <h2 id="visibility-title" className="type-h3 [overflow-wrap:anywhere]">{selected?.isActive ? "Archive" : "Restore"} {selected?.name}?</h2>
        <p id="visibility-description" className="my-5 text-graphite">{selected?.isActive ?
          "This hides the product from the storefront. Stock and past orders are preserved." :
          "This makes the product visible on the storefront again."}</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button className={button} disabled={busy} onClick={() => dialog.current.close()}>Cancel</button>
          <button className={primary} disabled={busy} onClick={confirm}>{busy ? "Saving..." : selected?.isActive ? "Archive" : "Restore"}</button>
        </div>
      </dialog>
    </>
  );
}



