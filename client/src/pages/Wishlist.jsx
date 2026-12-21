import PageMeta from "../components/common/PageMeta";
import RequestStatus from "../components/catalogue/RequestStatus";
import { Link } from "react-router-dom";
import CatalogueHeader from "../components/catalogue/CatalogueHeader";
import Container from "../components/layout/Container";
import Grid from "../components/layout/Grid";
import WishlistItem from "../components/wishlist/WishlistItem";
import { useWishlist } from "../hooks/useWishlist";

const breadcrumbs = [
  { label: "Home", path: "/" },
  { label: "Wishlist", path: "/wishlist" },
];

export default function Wishlist() {
  const { savedItems, wishlistCount, resolution, ready } = useWishlist();

  return (
    <Container className="pb-20 md:pb-28">
      <PageMeta title="Wishlist" noIndex />
      <CatalogueHeader
        title={wishlistCount ? "Wishlist (" + wishlistCount + ")" : "Wishlist"}
        breadcrumbs={breadcrumbs}
      />
      <section aria-label="Saved items" tabIndex={-1} className="scroll-mt-28">
        <RequestStatus state={resolution} label="saved items" />
        {!ready ? <p className="py-10" role="status">Waiting for your wishlist...</p> : wishlistCount ? (
          <Grid role="list" className="gap-y-10 md:gap-y-12 lg:gap-y-16">
            {savedItems.map((item) => (
              <WishlistItem key={item.productId + ":" + item.variantId} item={item} />
            ))}
          </Grid>
        ) : (
          <div className="border-y border-warm-grey py-16 text-center md:py-24">
            <h2 className="type-h3">Your wishlist is empty.</h2>
            <p className="type-body mt-2 text-graphite">
              Save the pieces you love and revisit them anytime.
            </p>
            <Link to="/shop"
              className="mt-8 inline-flex min-h-14 items-center bg-ink px-8 font-medium text-ivory hover:bg-graphite focus-visible:-outline-offset-4 focus-visible:outline-ivory">
              Explore Collection
            </Link>
          </div>
        )}
      </section>
    </Container>
  );
}
