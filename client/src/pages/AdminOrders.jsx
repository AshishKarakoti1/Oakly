import { useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import CheckoutSummary from "../components/checkout/CheckoutSummary";
import { useRequest } from "../hooks/useCatalogue";
import { formatPrice } from "../utils/formatPrice";
import {
  filters, nextSteps, orderQuery, ordersPath, loadOrders, loadAdminOrder, moveOrder,
} from "../services/api/adminOrders";

const date = new Intl.DateTimeFormat("en-IN", {
  day:"numeric", month:"short", year:"numeric", timeZone:"Asia/Kolkata",
});
const action = "inline-flex min-h-11 items-center underline underline-offset-4";
const primary = "min-h-12 bg-ink px-6 text-ivory disabled:opacity-60";
const input = "h-12 min-w-0 w-full border border-warm-grey bg-transparent px-3";
const columns = "xl:grid-cols-[1.1fr_1.5fr_1fr_1fr_1fr]";
const names = { status:"All order statuses", paymentMethod:"All methods", paymentStatus:"All payments" };
const labels = { processing:"Start processing", shipped:"Mark shipped", delivered:"Mark delivered", cancelled:"Cancel order" };
const label = value => value === "cod" ? "Cash on delivery" : value === "simulated" ?
  "Simulated online" : value[0].toUpperCase()+value.slice(1);

function Failure({ error, retry }) {
  if (error.status === 404) return <p role="alert">Order not found.</p>;
  const denied = [401,403].includes(error.status);
  return <div role="alert">
    <p>{denied ? "Check your administrator access." : "Could not load order data."}</p>
    <button className={action} onClick={denied ? () => window.location.reload() : retry}>
      {denied ? "Check session" : "Try again"}
    </button>
  </div>;
}

function OrdersList({ query, state }) {
  const navigate = useNavigate();
  const key = new URLSearchParams(query);
  if (state.q) key.set("q",state.q);
  const { data,loading,error,retry } = useRequest(loadOrders,key.toString());
  if (data && data.page > Math.max(1,data.totalPages)) {
    return <Navigate replace to={ordersPath(query,Math.max(1,data.totalPages))} state={state}/>;
  }
  function apply(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    navigate(ordersPath(form),{state:{q:form.get("q").trim()}});
  }
  return <>
    <form key={key.toString()} role="search" aria-label="Orders" onSubmit={apply}
      className="grid grid-cols-2 gap-3 border-t border-ink py-5 md:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
      <input className={input+" col-span-2 md:col-span-4"} type="search" name="q" aria-label="Search orders" maxLength={120}
        defaultValue={state.q} placeholder="Order ID, customer name or email"/>
      {Object.entries(filters).map(([field,options]) => (
        <select key={field} name={field} defaultValue={query.get(field) || ""} aria-label={names[field]}
          className={input+" col-span-2 md:col-span-1"}>
          <option value="">{names[field]}</option>
          {options.map(option => <option key={option} value={option}>{label(option)}</option>)}
        </select>
      ))}
      <div className="col-span-2 flex items-center justify-end gap-5 md:col-span-1">
        <button className={primary+" flex-1 md:flex-none"}>Apply</button>
        <button type="button" className={action} onClick={e => {
          e.currentTarget.form.reset();
          navigate("/admin/orders");
        }}>Reset</button>
      </div>
    </form>
    {loading && <p role="status">Loading orders...</p>}
    {error && <Failure error={error} retry={retry}/>}
    {data && <>
      <div className="mb-3 flex items-center justify-between text-sm">
        <p role="status">{data.total} {data.total === 1 ? "order" : "orders"}</p>
        <button className={action} onClick={retry}>Refresh</button>
      </div>
      {!data.total && <p>No matching orders. Try resetting the filters.</p>}
      <div aria-hidden="true" className={"hidden gap-4 border-y border-warm-grey py-3 font-mono text-[11px] uppercase tracking-wider text-graphite xl:grid "+columns}>
        <span>Order</span><span>Customer</span><span>Fulfilment</span><span>Payment</span><span className="text-right">Total</span>
      </div>
      <ul aria-label="Orders">{data.items.map(o => (
        <li key={o.orderId} className="border-b border-warm-grey">
          <Link to={"/admin/orders/"+o.orderId+(query.size ? "?"+query : "")} state={state}
            className={"grid grid-cols-2 items-center gap-4 py-5 text-sm hover:bg-limestone "+columns}>
            <div><span className="font-mono underline underline-offset-4">#{o.orderId.slice(-8).toUpperCase()}</span>
              <time dateTime={o.createdAt} className="mt-1 block text-graphite">{date.format(new Date(o.createdAt))}</time>
            </div>
            <div className="[overflow-wrap:anywhere]">{o.customer}
              <p className="text-graphite">{o.itemCount} {o.itemCount === 1 ? "item" : "items"}</p>
            </div>
            <p className={o.status === "cancelled" ? "text-brick" : ""}><span className="block text-xs text-graphite xl:sr-only">Fulfilment</span>{label(o.status)}</p>
            <div><span className="block text-xs text-graphite xl:sr-only">Payment</span>{label(o.paymentStatus)}<p className="text-graphite">{label(o.paymentMethod)}</p></div>
            <p className="col-span-2 flex justify-between border-t border-warm-grey pt-2 font-medium tabular-nums xl:col-span-1 xl:block xl:border-0 xl:pt-0 xl:text-right"><span className="xl:sr-only">Total</span>{formatPrice(o.total)}</p>
          </Link>
        </li>
      ))}</ul>
      {data.totalPages > 1 && <nav aria-label="Order pages" className="flex items-center justify-between py-6 text-sm">
        <span>{data.page > 1 && <Link className={action} to={ordersPath(query,data.page-1)} state={state}>Previous</Link>}</span>
        Page {data.page} of {data.totalPages}
        <span>{data.page < data.totalPages && <Link className={action} to={ordersPath(query,data.page+1)} state={state}>Next</Link>}</span>
      </nav>}
    </>}
  </>;
}

function Confirm({ order, target, close, finish }) {
  const ref = useRef(null);
  const [busy,setBusy] = useState(false);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  },[]);
  async function submit() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await moveOrder(order,target);
      finish("Order updated. "+label(result.status)+" / "+label(result.paymentStatus)+".");
    } catch (error) {
      if (error.status === 409) finish(error.message);
      else finish("Could not confirm the update. Check the latest status before trying again.");
    }
  }
  const cancel = target === "cancelled";
  const cod = order.paymentMethod === "cod";
  const message = {
    processing:"This marks the order as being prepared for dispatch.",
    shipped:"Once shipped, this order can no longer be cancelled.",
    delivered:"Delivery is final."+(cod ? " This also marks the COD payment as paid." : ""),
    cancelled:"This permanently cancels the order and restores all item quantities. "+
      (cod ? "The pending COD payment will be voided." : "A simulated refund of "+formatPrice(order.total)+" will be recorded. No money moves."),
  };
  return <dialog ref={ref} aria-labelledby="confirm-heading" aria-describedby="confirm-message"
    onCancel={e => {e.preventDefault(); if (!busy) close();}}
    className="m-auto w-[min(92vw,30rem)] bg-ivory p-7 text-ink backdrop:bg-black/40">
    <h2 id="confirm-heading" className="type-h3">{labels[target]}?</h2>
    <p className="mt-4 break-all font-mono text-xs">#{order.orderId}</p>
    <p className="my-5" id="confirm-message">{message[target]}</p>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <button className={action} disabled={busy} onClick={close}>Go back</button>
      <button className={cancel ? "min-h-12 bg-brick px-6 text-ivory" : primary} disabled={busy} onClick={submit}>
        {busy ? "Saving..." : labels[target]}
      </button>
    </div>
  </dialog>;
}

function focusNotice(node) { node?.focus(); }

function Details({ id }) {
  const { data:o,loading,error,retry } = useRequest(loadAdminOrder,id);
  const [target,setTarget] = useState(null);
  const [message,setMessage] = useState("");
  function finish(text) {
    setTarget(null);
    setMessage(text);
    retry();
  }
  if (loading) return <p role="status">Loading order...</p>;
  if (error) return <Failure error={error} retry={retry}/>;
  const a = o.address;
  return <>
    {message && <p className="mb-5 font-medium" tabIndex={-1} role="status" ref={focusNotice}>{message}</p>}
    <div className="grid gap-x-12 xl:grid-cols-2">
      <section className="min-w-0 border-t border-ink pt-6">
        <p className="break-all font-mono text-xs">#{o.orderId}</p>
        <time dateTime={o.createdAt} className="mt-2 block text-graphite">{date.format(new Date(o.createdAt))}</time>
        <h2 className="type-h2 my-5">{label(o.status)}</h2>
        <p>{label(o.paymentMethod)} &middot; {label(o.paymentStatus)}</p>
        <p className="mt-2 text-sm text-graphite">Demo order. No real payments or deliveries.</p>
        <div className="my-6 flex flex-wrap gap-5">
          {nextSteps[o.status].map(step => <button key={step} onClick={() => setTarget(step)}
            className={step === "cancelled" ? action+" text-brick" : primary}>{labels[step]}</button>)}
          {!nextSteps[o.status].length && <p>This order is final.</p>}
        </div>
        <div className="border-t border-warm-grey pt-6 leading-relaxed [overflow-wrap:anywhere]">
          <h2 className="type-h3 mb-4">Delivery details</h2>
          <p>{a.fullName}</p><p>{o.email}</p><p>{a.mobile}</p>
          <p className="mt-3">{[a.building,a.locality,a.landmark].filter(Boolean).join(", ")}</p>
          <p>{a.city}, {a.state} {a.pinCode}</p><p>{a.country}</p>
        </div>
      </section>
      <div className="min-w-0 xl:[&>aside]:mt-0 xl:[&>aside]:border-ink"><CheckoutSummary preview={o} inline /></div>
    </div>
    {target && <Confirm order={o} target={target} close={() => setTarget(null)} finish={finish}/>}
  </>;
}

export default function AdminOrders() {
  const { orderId } = useParams();
  const location = useLocation();
  const query = orderQuery(location.search);
  const state = { q:typeof location.state?.q === "string" ? location.state.q : "" };
  if (!orderId) return <OrdersList query={query} state={state}/>;
  return <>
    <Link className={action+" mb-5"} to={ordersPath(query)} state={state}>Back to orders</Link>
    <Details key={orderId} id={orderId}/>
  </>;
}

