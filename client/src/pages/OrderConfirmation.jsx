import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "../components/layout/Container";
import Wordmark from "../components/common/Wordmark";
import CheckoutSummary from "../components/checkout/CheckoutSummary";
import { useAuth } from "../hooks/useAuth";
import { useRequest } from "../hooks/useCatalogue";
import { readOrder } from "../services/api/orders";

function Receipt({ id }) {
  const { restore } = useAuth();
  const { data, error, loading, retry } = useRequest(readOrder, id);
  useEffect(() => {
    if (error?.status === 401) restore().catch(() => {});
  }, [error, restore]);

  if (loading || error?.status === 401) return <p role="status">Checking your order...</p>;
  if (error) {
    const missing = [403, 404].includes(error.status);
    return (
      <div role="alert">
        <h1 className="type-h2">{missing ? "Order unavailable" : "Couldn’t load your receipt"}</h1>
        <p className="mt-4">{missing ? "Check the order link and your signed-in account."
          : "Your order was submitted. Retry loading the receipt here."}</p>
        {!missing && <button type="button" className="mt-4 min-h-11 underline" onClick={retry}>Try again</button>}
      </div>
    );
  }

  const { address, orderId, paymentMethod, paymentStatus, status } = data;
  return (
    <div className="grid items-start gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
      <div className="min-w-0">
        <p className="type-utility break-all text-graphite">Order #{orderId}</p>
        <h1 className="type-h2 mt-4">{status === "cancelled" ? "Order cancelled" : "Thank you for your order"}</h1>
        <p className="mt-3 text-graphite">Demo order · No real payment or delivery</p>
        <dl className="mt-8 divide-y divide-warm-grey border-y border-warm-grey">
          <div className="flex justify-between gap-4 py-5">
            <dt>Order status</dt><dd className="capitalize">{status}</dd>
          </div>
          <div className="flex justify-between gap-4 py-5">
            <dt>Payment</dt>
            <dd className="text-right">{paymentMethod === "cod" ? "Cash on delivery" : "Simulated online"} · {paymentStatus}</dd>
          </div>
          <div className="py-5">
            <dt className="font-medium">Delivery address</dt>
            <dd className="mt-2 break-words leading-relaxed text-graphite">
              {address.fullName}<br />
              {[address.building, address.locality, address.landmark].filter(Boolean).join(", ")}<br />
              {address.city}, {address.state} {address.pinCode}<br />
              {address.country}
            </dd>
          </div>
        </dl>
        <Link to="/shop" className="mt-7 inline-flex min-h-14 items-center bg-ink px-7 text-ivory hover:bg-graphite">
          Continue shopping
        </Link>
        <Link to="/account/orders" className="ml-5 inline-flex min-h-12 items-center underline underline-offset-4">My Orders</Link>
      </div>
      <CheckoutSummary preview={data} />
    </div>
  );
}

export default function OrderConfirmation() {
  const { user } = useAuth();
  const { orderId } = useParams();
  useEffect(() => {
    const previous = document.title;
    document.title = "Order confirmation | Oakly";
    return () => { document.title = previous; };
  }, []);
  return (
    <div className="min-h-dvh bg-ivory text-ink">
      <header className="border-b border-warm-grey">
        <Container className="mx-auto flex min-h-20 max-w-[1440px] items-center justify-between gap-5">
          <Link to="/" aria-label="Oakly home"><Wordmark className="w-24 md:w-32" /></Link>
          <Link to="/account" className="type-nav underline underline-offset-4">My account</Link>
        </Container>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Container className="mx-auto max-w-[1440px] py-10 md:py-16">
          <Receipt key={user.id + orderId} id={orderId} />
        </Container>
      </main>
    </div>
  );
}
