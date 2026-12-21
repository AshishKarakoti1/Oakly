import PageMeta from "../components/common/PageMeta";
import { Link } from "react-router-dom";
import CatalogueHeader from "../components/catalogue/CatalogueHeader";
import CartItem from "../components/cart/CartItem";
import CartSummary from "../components/cart/CartSummary";
import Container from "../components/layout/Container";
import { useCart } from "../hooks/useCart";

const breadcrumbs = [
  { label: "Home", path: "/" },
  { label: "Shopping Cart", path: "/cart" },
];

export default function Cart() {
  const { lines, itemCount, ready } = useCart();
  const empty = lines.length === 0;

  return (
    <Container className="mx-auto max-w-[1440px] pb-20 md:pb-28">
      <PageMeta title="Shopping cart" noIndex />
      <CatalogueHeader
        title={empty ? "Shopping Cart" : "Shopping Cart (" + itemCount + ")"}
        breadcrumbs={breadcrumbs}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)] lg:items-start lg:gap-12 xl:gap-20">
        <section
          data-cart-list
          tabIndex={-1}
          aria-label="Cart contents"
          className={`min-w-0 scroll-mt-28 border-y border-warm-grey ${empty ? "lg:col-span-2" : ""}`}
        >
          {!ready ? <p className="py-10" role="status">Waiting for your cart...</p> : empty ? (
            <div className="py-16 text-center md:py-24">
              <h2 className="type-h3" role="status">Your cart is empty.</h2>
              <p className="type-body mt-2 text-graphite">
                Explore furniture and objects for your home.
              </p>
              <Link
                to="/shop"
                className="mt-8 inline-flex min-h-14 items-center justify-center bg-ink px-8 font-medium text-ivory hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <>
              <h2 className="sr-only">Items in your cart</h2>
              <ul className="divide-y divide-warm-grey">
                {lines.map((line) => (
                  <CartItem key={line.productId + ":" + line.variantId} line={line} />
                ))}
              </ul>
            </>
          )}
        </section>

        {!empty && (
          <aside aria-labelledby="order-summary" className="lg:sticky lg:top-28 lg:border-t lg:border-warm-grey lg:pt-6">
            <h2 id="order-summary" className="type-h3 mb-6">Order Summary</h2>
            <CartSummary />
            <p className="mt-3 text-sm text-graphite">
              Shipping and applicable charges will be calculated at checkout.
            </p>
            <Link
              to="/shop"
              className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-graphite"
            >
              Continue Shopping
            </Link>
          </aside>
        )}
      </div>
    </Container>
  );
}
