import { Link } from "react-router-dom";
import { PiArrowClockwise } from "react-icons/pi";
import { useRequest } from "../hooks/useCatalogue";
import { loadDashboard } from "../services/api/dashboard";
import { formatPrice } from "../utils/formatPrice";

const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
});
const caption = "font-mono text-[11px] uppercase tracking-wider text-graphite";
const row = "flex min-h-20 items-center justify-between gap-3 border-b border-warm-grey py-3";
const action = "inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4";

export default function Dashboard() {
  const { data, error, loading, retry } = useRequest(loadDashboard, "overview");
  if (loading) return <p role="status">Loading store overview...</p>;
  if (error) {
    const denied = [401,403].includes(error.status);
    return (
      <div role="alert">
        <p>{denied ? "Your session or admin access has changed." : "Could not load store data."}</p>
        <button className={action} onClick={denied ? () => window.location.reload() : retry}>
          {denied ? "Check access again" : "Try again"}
        </button>
      </div>
    );
  }

  const metrics = [
    ["Active products", data.products], ["Total orders", data.orders],
    ["To fulfil", data.pending], ["Low stock", data.low], ["Out of stock", data.out],
  ];
  return (
    <>
      <section aria-label="Store totals" className="border-y border-ink">
        <div className="flex flex-wrap items-start justify-between gap-4 py-6">
          <div className="min-w-0">
            <p className={caption}>Paid order value / simulated</p>
            <p className="my-2 text-4xl font-medium tracking-tight [overflow-wrap:anywhere] md:text-5xl">{formatPrice(data.paid)}</p>
            <p className="text-sm text-graphite">All time, excluding cancelled orders</p>
          </div>
          <button className={action} onClick={retry}><PiArrowClockwise aria-hidden="true" /> Refresh</button>
        </div>
        <dl className="grid grid-cols-2 gap-5 border-t border-warm-grey py-6 sm:grid-cols-3 xl:grid-cols-5">
          {metrics.map(([name, value]) => (
            <div key={name}>
              <dt className="text-sm text-graphite">{name}</dt>
              <dd className="mt-1 text-3xl font-medium tabular-nums">{value.toLocaleString("en-IN")}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink pb-3">
            <h2 className="type-h3">Recent orders</h2>
            <Link className={action} to="/admin/orders">Orders</Link>
          </div>
          {!data.recent.length && <p className="py-6 text-graphite">No orders yet.</p>}
          <ul>{data.recent.map(order => (
            <li className={row} key={order._id}>
              <div>
                <Link className="flex min-h-11 items-center font-mono text-sm underline underline-offset-4" to={"/admin/orders/" + order._id}>#{order._id.slice(-8).toUpperCase()}</Link>
                <time className="text-sm text-graphite" dateTime={order.createdAt}>{date.format(new Date(order.createdAt))}</time>
              </div>
              <div className="text-right">
                <p className="font-medium tabular-nums">{formatPrice(order.total)}</p>
                <p className="text-sm text-graphite capitalize">{order.status}</p>
              </div>
            </li>
          ))}</ul>
        </section>
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink pb-3">
            <h2 className="type-h3">Stock alerts</h2>
            <Link className={action} to="/admin/inventory">Inventory</Link>
          </div>
          {!data.alerts.length && <p className="py-6 text-graphite">No stock alerts.</p>}
          <ul>{data.alerts.map(v => (
            <li className={row} key={v.id}>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="font-medium">{v.name}</p>
                <p className="text-sm text-graphite">{[v.variant, v.size].filter(Boolean).join(" / ")}</p>
              </div>
              <span className={"shrink-0 text-sm " + (v.stock ? "" : "text-brick")}>
                {v.stock ? v.stock + " left" : "Out of stock"}
              </span>
            </li>
          ))}</ul>
          <p className="mt-4 text-sm text-graphite">Low stock means 1 to {data.threshold} units per active variant.</p>
        </section>
      </div>
    </>
  );
}


