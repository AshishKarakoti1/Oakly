import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const actionClass = "type-nav inline-flex min-h-11 shrink-0 items-center underline underline-offset-4 hover:text-graphite";

export default function AccountOverview() {
  const { user } = useAuth();
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");

  return (
    <div className="min-w-0 [overflow-wrap:anywhere]">
      <h2 className="type-h2">Hello, <bdi>{user.firstName}</bdi></h2>
      <p className="type-body mt-3 text-graphite">
        Review your orders, personal details and saved favourites.
      </p>

      <section aria-labelledby="account-details" className="mt-8 border-t border-warm-grey py-6 md:mt-12 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h3 id="account-details" className="type-h3">Personal Details</h3>
          <Link to="/account/profile" className={actionClass}>
            Edit<span className="sr-only"> personal details</span>
          </Link>
        </div>
        <div className="type-body mt-2 space-y-1 text-graphite">
          <p><bdi>{fullName}</bdi></p>
          <p>{user.email}</p>
        </div>
      </section>

      <section aria-labelledby="account-orders" className="border-t border-warm-grey py-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h3 id="account-orders" className="type-h3">My Orders</h3>
          <Link to="/account/orders" className={actionClass}>View orders</Link>
        </div>
      </section>

      <section aria-labelledby="account-wishlist" className="border-y border-warm-grey py-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h3 id="account-wishlist" className="type-h3">Wishlist</h3>
          <Link to="/wishlist" className={actionClass}>View Wishlist</Link>
        </div>
        <p className="type-body mt-2 text-graphite">
          Find the pieces you've saved for your home.
        </p>
      </section>
    </div>
  );
}
