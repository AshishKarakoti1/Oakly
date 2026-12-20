import { useEffect } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import StoreImage from "../components/common/StoreImage";
import CheckoutSummary from "../components/checkout/CheckoutSummary";
import { useAuth } from "../hooks/useAuth";
import { useRequest } from "../hooks/useCatalogue";
import { readOrder } from "../services/api/orders";
import { historyPath, orderPage, readHistory } from "../services/api/orderHistory";
import { formatPrice } from "../utils/formatPrice";

const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata",
});
const action = "inline-flex min-h-11 items-center underline underline-offset-4 hover:text-graphite";

function OrderList({ result }) {
  const { data, meta } = result;
  const { page, totalPages, hasNextPage } = meta;
  if (page > Math.max(1, totalPages)) return <Navigate replace to={historyPath(1)} />;
  if (!data.length) return (
    <div className="mt-6 border-t border-warm-grey py-10">
      <h3 className="type-h3">No orders yet</h3>
      <p className="mt-3 text-graphite">Your purchases will appear here after checkout.</p>
      <Link className="mt-7 inline-flex min-h-14 items-center bg-ink px-7 text-ivory hover:bg-graphite" to="/shop">
        Explore the collection
      </Link>
    </div>
  );
  return (
    <>
      <ol className="mt-6 divide-y divide-warm-grey border-y border-warm-grey">
        {data.map(({ orderId, createdAt, status, paymentStatus, total, itemCount, firstItem }) => (
          <li key={orderId}>
            <Link to={"/account/orders/" + orderId + (page > 1 ? "?page=" + page : "")}
              className="group block py-6 focus-visible:outline-offset-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <time dateTime={createdAt} className="text-lg font-medium">{date.format(new Date(createdAt))}</time>
                <span className="text-sm capitalize">{status}</span>
              </div>
              <p className="type-utility mt-1 break-all text-graphite">Order #{orderId}</p>
              <div className="mt-5 flex items-start gap-4">
                <div className="w-16 shrink-0 sm:w-24">
                  <StoreImage src={firstItem.image} label="Product" className="aspect-square w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 font-medium">
                    <h3 className="break-words">{firstItem.productName}</h3>
                    <span className="tabular-nums">{formatPrice(total)}</span>
                  </div>
                  <p className="mt-1 text-sm text-graphite">{firstItem.variantName}</p>
                  <p className="mt-2 text-sm text-graphite">
                    {itemCount} {itemCount === 1 ? "item" : "items"} · Payment {paymentStatus}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-right text-sm underline underline-offset-4 group-hover:text-graphite">
                View order details
              </p>
            </Link>
          </li>
        ))}
      </ol>
      {totalPages > 1 && (
        <nav aria-label="Order history pages" className="mt-5 flex items-center justify-between gap-3 text-sm">
          {page > 1 ? <Link className={action} to={historyPath(page - 1)}>Previous</Link> : <span />}
          <span>Page {page} of {totalPages}</span>
          {hasNextPage ? <Link className={action} to={historyPath(page + 1)}>Next</Link> : <span />}
        </nav>
      )}
    </>
  );
}

function Details({ order }) {
  const { address, orderId, createdAt, status, paymentMethod, paymentStatus } = order;
  return (
    <div className="mt-4">
      <p className="type-utility break-all text-graphite">Order #{orderId}</p>
      <time dateTime={createdAt} className="mt-2 block">{date.format(new Date(createdAt))}</time>
      <dl className="mt-6 divide-y divide-warm-grey border-t border-warm-grey">
        <div className="flex justify-between gap-4 py-4">
          <dt>Order status</dt><dd className="capitalize">{status}</dd>
        </div>
        <div className="flex justify-between gap-4 py-4">
          <dt>Payment</dt>
          <dd className="text-right">{paymentMethod === "cod" ? "Cash on delivery" : "Simulated online"} · {paymentStatus}</dd>
        </div>
        <div className="grid gap-3 pt-5 sm:grid-cols-2">
          <dt className="font-medium">Delivery address</dt>
          <dd className="break-words leading-relaxed text-graphite">
            {address.fullName}<br />
            {[address.building, address.locality, address.landmark].filter(Boolean).join(", ")}<br />
            {address.city}, {address.state} {address.pinCode}<br />
            {address.country}
          </dd>
        </div>
      </dl>
      <CheckoutSummary preview={order} inline />
      <p className="mt-6 text-sm text-graphite">Demo order · No real payment or delivery</p>
    </div>
  );
}

function History({ id, page }) {
  const { restore } = useAuth();
  const { data, loading, error, retry } = useRequest(id ? readOrder : readHistory, id || page);
  useEffect(() => {
    if (error?.status === 401) restore().catch(() => {});
  }, [error, restore]);

  if (loading || error?.status === 401) return <p role="status" className="py-8">Loading orders...</p>;
  if (error) {
    const missing = error.status === 404 || error.status === 403;
    return (
      <div className="mt-6" role="alert">
        <p>{missing ? "This order is unavailable for your account." : "We couldn’t load your order information."}</p>
        {!missing && <button className={action} type="button" onClick={retry}>Try again</button>}
      </div>
    );
  }
  return id ? <Details order={data} /> : <OrderList result={data} />;
}

export default function AccountOrders() {
  const { user } = useAuth();
  const { orderId } = useParams();
  const [search] = useSearchParams();
  const page = orderPage(search.get("page"));
  return (
    <section aria-labelledby="orders-title">
      {orderId && <Link className={action + " mb-3"} to={historyPath(page)}>Back to My Orders</Link>}
      <h2 className="type-h2" id="orders-title">{orderId ? "Order Details" : "My Orders"}</h2>
      <History key={user.id} id={orderId} page={page} />
    </section>
  );
}
