import { useAccountLink } from "./useAccountLink";
import { useWishlist } from "../../../hooks/useWishlist";
import { useCart } from "../../../hooks/useCart";
import { useState } from "react";
import SearchOverlay from "../../catalogue/SearchOverlay";
import { NavLink } from "react-router-dom";

import {
  PiMagnifyingGlass,
  PiHeart,
  PiUser,
  PiShoppingCartSimple,
} from "react-icons/pi";

function CountBadge({ count }) {
  if (!count) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-medium leading-none tabular-nums text-ivory"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

const NavActions = ({ onSearch }) => {
  const { itemCount, openCart } = useCart();
  const account = useAccountLink();
  const { wishlistCount } = useWishlist();
  const wishlistLabel = `Wishlist, ${wishlistCount} saved ${wishlistCount === 1 ? "item" : "items"}`;
  const actions = [
    { path: "/wishlist", label: wishlistLabel, icon: PiHeart },
    { ...account, icon: PiUser },
  ];
  const cartLabel = `Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Shopping actions">
      <ul className="flex items-center">
        <li>
          <button type="button" aria-label="Search" aria-haspopup="dialog"
            onClick={() => { onSearch(); setOpen(true); }}
            className="flex size-11 items-center justify-center text-ink hover:opacity-60">
            <PiMagnifyingGlass size={22} aria-hidden="true" />
          </button>
          {open && <SearchOverlay onClose={() => setOpen(false)} />}
        </li>
        {actions.map(({ label, path, state, icon: Icon }) => (
          <li key={path} className="hidden lg:block">
            <NavLink
              to={path}
              state={state}
              aria-label={label}
              className="group relative flex size-11 items-center justify-center text-ink transition-opacity duration-200 hover:opacity-60 motion-reduce:transition-none"
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={22}
                    aria-hidden="true"
                  />

                  {path === "/wishlist" && <CountBadge count={wishlistCount} />}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0.5 h-1 w-1 rounded-full bg-ink"
                    />
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
        <li>
          <button
            id="header-cart"
            type="button"
            aria-haspopup="dialog"
            aria-label={cartLabel}
            onClick={(event) => {
              onSearch();
              openCart(event.currentTarget);
            }}
            className="relative flex size-11 items-center justify-center text-ink transition-opacity hover:opacity-60 motion-reduce:transition-none"
          >
            <PiShoppingCartSimple size={22} aria-hidden="true" />
            <CountBadge count={itemCount} />
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default NavActions;
