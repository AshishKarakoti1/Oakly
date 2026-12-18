import { NavLink } from "react-router-dom";

import {
  PiMagnifyingGlass,
  PiHeart,
  PiUser,
  PiShoppingCartSimple,
} from "react-icons/pi";

const actions = [
  {
    label: "Search",
    path: "/search",
    icon: PiMagnifyingGlass,
  },
  {
    label: "Wishlist",
    path: "/wishlist",
    icon: PiHeart,
  },
  {
    label: "Account",
    path: "/account",
    icon: PiUser,
  },
  {
    label: "Cart",
    path: "/cart",
    icon: PiShoppingCartSimple,
  },
];

const NavActions = () => {
  return (
    <nav aria-label="Shopping actions">
      <ul className="flex items-center">
        {actions.map(({ label, path, icon: Icon }) => (
          <li
            key={path}
            className={
              label === "Wishlist" || label === "Account"
                ? "hidden lg:block"
                : ""
            }
          >
            <NavLink
              to={path}
              aria-label={label}
              className="group relative flex size-11 items-center justify-center text-ink transition-opacity duration-200 hover:opacity-60 motion-reduce:transition-none"
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={22}
                    aria-hidden="true"
                  />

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
      </ul>
    </nav>
  );
};

export default NavActions;