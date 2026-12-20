import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const links = [
  { to: "/account", label: "Overview" },
  { to: "/account/orders", label: "My Orders" },
  { to: "/account/profile", label: "Personal Details" },
  { to: "/wishlist", label: "Wishlist" },
];

export default function AccountNav() {
  const { logout, pending } = useAuth();
  const [failed, setFailed] = useState(false);

  async function signOut() {
    if (pending) return;
    setFailed(false);
    try {
      // AuthGate returns guests to login only after the server confirms logout.
      await logout();
    } catch {
      setFailed(true);
    }
  }

  return (
    <nav aria-label="My account"
      className="col-span-full min-w-0 border-b border-warm-grey lg:col-span-3 lg:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-x-5 lg:block">
        <ul className="flex flex-wrap gap-x-4 sm:gap-x-8 lg:flex-col lg:items-start lg:gap-1">
          {links.map(({ to, label }) => (
            <li key={to}>
              <NavLink to={to} end={to !== "/account/orders"}
                className={({ isActive }) =>
                  `type-nav flex min-h-12 items-center whitespace-nowrap transition-colors
                  focus-visible:-outline-offset-2 motion-reduce:transition-none
                  ${isActive
                    ? "font-medium text-ink underline decoration-1 underline-offset-8"
                    : "text-graphite hover:text-ink"}`
                }>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="lg:mt-6 lg:border-t lg:border-warm-grey lg:pt-4">
          <button type="button" onClick={signOut} disabled={Boolean(pending)}
            aria-busy={pending === "logout"}
            className="type-nav min-h-12 underline underline-offset-4 hover:text-graphite
              focus-visible:-outline-offset-2 disabled:opacity-60">
            {pending === "logout" ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </div>
      {failed && (
        <p role="alert" className="type-nav pb-4 text-brick lg:mt-2">
          We couldn't confirm sign-out. Check your connection and try Sign Out again.
        </p>
      )}
    </nav>
  );
}
