import PaymentOptions from "../components/checkout/PaymentOptions";
import { createAttempt } from "../services/api/orders";
import { formatPrice } from "../utils/formatPrice";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Wordmark from "../components/common/Wordmark";
import Container from "../components/layout/Container";
import { useAuth } from "../hooks/useAuth";
import { useShopping } from "../hooks/useShopping";
import { useRequest } from "../hooks/useCatalogue";
import { accountRequest } from "../services/api/client";
import DeliveryForm from "../components/checkout/DeliveryForm";
import CheckoutSummary from "../components/checkout/CheckoutSummary";

function loadPreview(revision, signal) {
  return accountRequest("/checkout/preview", { method: "POST", data: { revision }, signal });
}

function CheckoutDetails({ user, preview, onPlaced }) {
  const [address, setAddress] = useState(null);
  const [payment, setPayment] = useState(null);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState(null);
  const { restore } = useAuth();
  const { reload } = useShopping();
  const attempt = useRef(null);
  const locked = useRef(false);
  const uncertain = failure && (!failure.status || failure.status >= 500 || failure.status === 408);
  const changed = failure?.status === 409;

  function choosePayment(next) {
    attempt.current = null;
    setFailure(null);
    setPayment(next);
  }

  async function submit() {
    if (locked.current || !address || !payment || changed) return;
    locked.current = true;
    setSending(true);
    try {
      attempt.current ??= createAttempt(preview, address, payment);
      const orderId = await attempt.current();
      onPlaced(orderId);
    } catch (error) {
      locked.current = false;
      setSending(false);
      setFailure(error);
      if (error.status === 401) restore().catch(() => {});
    }
  }

  return (
    <div className="min-w-0">
      <fieldset className="min-w-0" disabled={sending || Boolean(uncertain) || changed}>
        <legend className="sr-only">Delivery and payment</legend>
        <DeliveryForm user={user} review={address} onReview={(next) => {
          setAddress(next);
          choosePayment(null);
        }} />
        {address && <PaymentOptions total={preview.total} payment={payment} onChange={choosePayment} />}
      </fieldset>
      {failure && !sending && (
        <p role="alert" className="mt-5 text-brick">
          {uncertain ? "We couldn’t confirm the order. Retry here to check the same order without placing it twice."
            : failure.code === "PAYMENT_FAILED" ? "Payment declined. Your cart is unchanged. Choose Success or cash on delivery to try again."
            : failure.message}
        </p>
      )}
      {address && (
        <button type="button" disabled={sending || !payment}
          onClick={changed ? reload : submit}
          className="mt-6 min-h-14 w-full bg-ink px-5 font-medium text-ivory hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory disabled:bg-warm-grey disabled:text-graphite">
          {sending ? "Placing order..." : changed ? "Refresh checkout" : uncertain ? "Retry confirmation"
            : payment?.simulateFailure ? "Simulate failed payment" : "Place order · " + formatPrice(preview.total)}
        </button>
      )}
    </div>
  );
}
function Review({ revision, onPlaced }) {
  const { restore, user } = useAuth();
  const { reload } = useShopping();
  const { data, error, loading, retry } = useRequest(loadPreview, revision);

  useEffect(() => {
    if (error?.status === 401) restore().catch(() => {});
  }, [error, restore]);

  if (loading || error?.status === 401) {
    return <p role="status">Checking prices and availability...</p>;
  }
  if (error) {
    if (error.code === "CART_UNAVAILABLE" || error.code === "INVALID_CART") {
      return (
        <div role="alert">
          <p>{error.message}</p>
          <Link to="/cart" className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4">
            Review cart
          </Link>
        </div>
      );
    }
    const changed = error.status === 409;
    return (
      <div role="alert">
        <p>{changed ? error.message : "We couldn't confirm your order total."}</p>
        <button type="button" onClick={changed ? reload : retry}
          className="mt-3 min-h-11 underline underline-offset-4">
          {changed ? "Refresh cart" : "Try again"}
        </button>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 items-start lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
      <CheckoutSummary preview={data} />
      <CheckoutDetails onPlaced={onPlaced} key={data.previewId} user={user} preview={data} />
    </div>
  );
}

export default function Checkout() {
  const { user } = useAuth();
  useEffect(() => {
    const previous = document.title;
    document.title = "Checkout | Oakly";
    return () => { document.title = previous; };
  }, []);
  const { ready, busy, notice, snapshot, info, reload } = useShopping();
  const [placed, setPlaced] = useState(null);
  if (placed?.owner === user.id) return <Navigate replace to={"/checkout/success/" + placed.id} />;
  if (user.role !== "customer") return <Navigate replace to="/account" />;
  if (ready && !busy && !snapshot.cart.length) return <Navigate replace to="/cart" />;

  return (
    <div className="min-h-dvh bg-ivory text-ink">
      <header className="border-b border-warm-grey">
        <Container className="mx-auto flex min-h-20 max-w-[1440px] items-center justify-between gap-5">
          <Link to="/" aria-label="Oakly home"><Wordmark className="w-24 md:w-32" /></Link>
          <Link to="/cart" className="type-nav inline-flex min-h-11 items-center underline underline-offset-4">
            Back to cart
          </Link>
        </Container>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Container className="mx-auto max-w-[1440px] pt-7 pb-16 md:pt-12 md:pb-24">
          <h1 className="type-h2 mb-6 md:mb-10">Checkout</h1>
          {notice ? <p>Reload your shopping data to continue.</p>
            : busy || !ready ? <p role="status">Preparing your cart...</p>
            : info ? <Link className="underline underline-offset-4" to="/cart">Review cart changes</Link>
            : <Review key={user.id} revision={snapshot.revision} onPlaced={(id) => {
                setPlaced({ owner: user.id, id });
                reload();
              }} />}
        </Container>
      </main>
    </div>
  );
}
