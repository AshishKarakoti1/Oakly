import { useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { PiMagnifyingGlass } from "react-icons/pi";
import { useRequest } from "../hooks/useCatalogue";
import { adjustStock, loadStock, resultingStock, stockPage, stockQuery } from "../services/api/inventory";

const link = "inline-flex min-h-11 items-center underline underline-offset-4";
const solid = "min-h-12 bg-ink px-6 text-ivory disabled:opacity-50";
const input = "min-h-12 min-w-0 w-full border border-warm-grey bg-transparent px-3";
const columns = "lg:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_5rem_7rem_5rem]";
const variantName = item => [item.variant,item.size].filter(Boolean).join(" / ");

function Adjustment({ item, close, finish }) {
  const ref = useRef(null);
  const [direction,setDirection] = useState(1);
  const [quantity,setQuantity] = useState("1");
  const [busy,setBusy] = useState(false);
  const delta = Number(quantity) * direction;
  const next = resultingStock(item.stock,delta);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  async function save(event) {
    event.preventDefault();
    if (busy || next === null) return;
    setBusy(true);
    try {
      const stock = await adjustStock(item,delta);
      finish(item.name + " / " + variantName(item) + " updated from " + item.stock + " to " + stock + " units.");
    } catch (error) {
      finish(error.status === 409 ? "Stock or visibility changed. Nothing was saved. Review the latest quantity." :
        "Could not confirm the adjustment. Check the refreshed quantity before retrying.");
    }
  }

  return <dialog ref={ref} aria-labelledby="adjust-title" onCancel={e => {
    e.preventDefault();
    if (!busy) close();
  }} className="m-auto w-[min(92vw,30rem)] bg-ivory p-6 text-ink backdrop:bg-black/40 sm:p-8">
    <h2 id="adjust-title" className="type-h3">Adjust stock</h2>
    <p className="mt-5 font-medium [overflow-wrap:anywhere]">{item.name} / {variantName(item)}</p>
    <p className="mt-1 font-mono text-xs text-graphite [overflow-wrap:anywhere]">{item.id}</p>
    <form onSubmit={save}>
      <fieldset disabled={busy} className="mt-6 grid min-w-0 grid-cols-2 gap-3">
        <label className="min-w-0 text-sm">Action
          <select value={direction} onChange={e => setDirection(Number(e.target.value))} className={input+" mt-2"}>
            <option value="1">Add</option><option value="-1" disabled={!item.stock}>Remove</option>
          </select>
        </label>
        <label className="min-w-0 text-sm">Units
          <input className={input+" mt-2"} required type="number" inputMode="numeric" min={1}
            max={direction === 1 ? 1000000 : Math.min(1000000,item.stock)}
            value={quantity} onChange={e => setQuantity(e.target.value)}/>
        </label>
      </fieldset>
      <div aria-live="polite" className="my-6 border-y border-warm-grey py-5">
        <p>Current stock &middot; {item.stock}</p>
        {next === null || Number(quantity) < 1 ? <p className="text-brick">Enter a positive whole quantity within the allowed range.</p> :
          <p className="mt-1 text-xl font-medium">New stock &middot; {next}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={busy} onClick={close} className={link}>Cancel</button>
        <button disabled={busy || next === null || Number(quantity) < 1} className={solid}>{busy ? "Saving..." : "Confirm change"}</button>
      </div>
    </form>
  </dialog>;
}

export default function AdminInventory() {
  const [search,setSearch] = useSearchParams();
  const params = stockQuery(search);
  const key = params.toString();
  const { data,error,loading,retry } = useRequest(loadStock,key);
  const [selected,select] = useState(null);
  const [message,setMessage] = useState("");

  const notice = useRef(null);
  function finish(text) {
    requestAnimationFrame(() => notice.current?.focus());
    select(null);
    setMessage(text);
    retry();
  }
  if (data && data.page > Math.max(1,data.totalPages)) {
    return <Navigate replace to={stockPage(params,Math.max(1,data.totalPages))}/>;
  }
  return <>
    <form role="search" aria-label="Inventory" key={key} className="grid grid-cols-2 gap-3 border-t border-ink py-5 lg:grid-cols-[2fr_1fr_auto_auto]"
      onSubmit={e => {
        e.preventDefault();
        setMessage("");
        setSearch(stockQuery(new FormData(e.currentTarget)));
      }}>
      <label className="relative col-span-2 lg:col-span-1">
        <PiMagnifyingGlass aria-hidden="true" className="absolute left-3 top-4"/>
        <input type="search" name="q" aria-label="Search inventory" placeholder="Search products, variants or IDs"
          className={input+" pl-10"} defaultValue={params.get("q") ?? ""} maxLength={100}/>
      </label>
      <select name="status" aria-label="Stock level" className={input+" col-span-2 lg:col-span-1"} defaultValue={params.get("status") ?? ""}>
        <option value="">All stock levels</option><option value="out">Out of stock</option>
        <option value="low">Low stock</option><option value="available">Above low stock</option>
      </select>
      <button className={solid}>Apply</button>
      <button type="button" className={link+" justify-center"} onClick={e => {
        e.currentTarget.form.reset();
        setSearch({});
        setMessage("");
      }}>Reset</button>
    </form>
    <p role="status" tabIndex={-1} ref={notice} className="mb-4">{message}</p>
    {loading && <p role="status">Loading inventory...</p>}
    {error && <div role="alert">
      {[401,403].includes(error.status) ? <button className={link} onClick={() => window.location.reload()}>Check admin access again</button> :
        <><p>Could not load inventory.</p><button className={link} onClick={retry}>Try again</button></>}
    </div>}
    {data && <>
      <div className="mb-4 flex flex-wrap justify-between gap-2 text-sm text-graphite">
        <p role="status">{data.total} {data.total === 1 ? "variant" : "variants"} across active products</p>
        <span>Low stock &middot; 1 to {data.threshold} units</span>
      </div>
      <div aria-hidden="true" className={"hidden gap-4 border-y border-warm-grey py-3 font-mono text-[11px] uppercase tracking-wider text-graphite lg:grid "+columns}>
        <span>Product</span><span>Variant</span><span>Units</span><span>Status</span><span className="text-right">Action</span>
      </div>
      {!data.total && <p>No matching variants. Try changing the filters.</p>}
      <ul aria-label="Active product variants">{data.items.map(item => (
        <li key={item.id} className={"grid grid-cols-3 items-center gap-4 border-b border-warm-grey py-4 text-sm "+columns}>
          <div className="col-span-3 min-w-0 [overflow-wrap:anywhere] lg:col-span-1">
            <h2 className="text-base font-medium">{item.name}</h2>
            <p className="mt-1 font-mono text-xs text-graphite">{item.id}</p>
          </div>
          <div className="col-span-3 flex items-center gap-2 [overflow-wrap:anywhere] lg:col-span-1">
            <span className="size-4 shrink-0 border border-black/15" style={{backgroundColor:item.color}}/>{variantName(item)}
          </div>
          <p className="font-medium tabular-nums">{item.stock} <span className="lg:sr-only">units</span></p>
          <p className={item.stock ? "text-graphite" : "text-brick"}>{!item.stock ? "Out of stock" : item.stock <= data.threshold ? "Low stock" : "In stock"}</p>
          <button className={link+" justify-self-end"} aria-label={"Adjust "+item.name+" "+item.id} onClick={() => select(item)}>Adjust</button>
        </li>
      ))}</ul>
      {data.totalPages > 1 && <nav aria-label="Inventory pages" className="flex items-center justify-between py-5 text-sm">
        <span>{data.page > 1 && <Link className={link} to={stockPage(params,data.page-1)}>Previous</Link>}</span>
        <span>Page {data.page} of {data.totalPages}</span>
        <span>{data.page < data.totalPages && <Link className={link} to={stockPage(params,data.page+1)}>Next</Link>}</span>
      </nav>}
    </>}
    {selected && <Adjustment item={selected} close={() => select(null)} finish={finish}/>}
  </>;
}
