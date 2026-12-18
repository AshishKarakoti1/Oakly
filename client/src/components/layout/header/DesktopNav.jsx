import { useRef } from "react";
import { NavLink, useMatch } from "react-router-dom";
import { PiCaretDown } from "react-icons/pi";
import { AnimatePresence, useIsPresent } from "motion/react";

import ShopMegaMenu from "./ShopMegaMenu";
import CollectionsMenu from "./CollectionsMenu";

const underlineClass =
  "absolute -bottom-0.5 left-0 h-px w-full origin-left bg-current transition-transform duration-200 ease-out motion-reduce:transition-none";

// Shared dropdown configuration

const dropdowns = [
  {
    id: "shop",
    label: "Shop",
    path: "/shop/*",
    component: ShopMegaMenu,
  },
  {
    id: "collections",
    label: "Collections",
    path: "/collections/*",
    component: CollectionsMenu,
  },
];

// Prevent interaction during exit animation

const MenuPanel = ({ component: Component, onClose }) => {
  const isPresent = useIsPresent();

  return (
    <div inert={!isPresent}>
      <Component onClose={onClose} />
    </div>
  );
};

// Reusable dropdown navigation item

const DropdownItem = ({
  item,
  activeMenu,
  openMenu,
  closeMenu,
  toggleMenu,
  scheduleClose,
  clearMenuTimer,
}) => {
  const buttonRef = useRef(null);

  const isActive = useMatch(item.path);
  const isOpen = activeMenu === item.id;

  const handlePointerEnter = (event) => {
    if (event.pointerType !== "mouse") return;

    clearMenuTimer();

    if (!isOpen) {
      openMenu(item.id, buttonRef.current);
    }
  };

  const handlePointerLeave = (event) => {
    if (event.pointerType !== "mouse") return;

    if (!event.currentTarget.contains(document.activeElement)) {
      scheduleClose();
    }
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      closeMenu();
    }
  };

  return (
    <li
      className="flex h-18 items-center"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
    >
      {/* Dropdown trigger */}

      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${item.id}-mega-menu` : undefined}
        onClick={() => toggleMenu(item.id, buttonRef.current)}
        className="group type-nav flex min-h-11 items-center gap-1.5 font-medium text-ink"
      >
        <span className="relative">
          {item.label}

          <span
            aria-hidden="true"
            className={`${underlineClass} ${
              isOpen || isActive
                ? "scale-x-100"
                : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
            }`}
          />
        </span>

        <PiCaretDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-200 motion-reduce:transition-none ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      {/* Dropdown content */}

      <AnimatePresence>
        {isOpen && (
          <MenuPanel
            key={item.id}
            component={item.component}
            onClose={closeMenu}
          />
        )}
      </AnimatePresence>
    </li>
  );
};

// Main desktop navigation

const DesktopNav = ({
  activeMenu,
  openMenu,
  closeMenu,
  toggleMenu,
  scheduleClose,
  clearMenuTimer,
}) => {
  return (
    <nav aria-label="Main navigation" className="hidden lg:block">
      <ul className="flex items-center gap-7">
        {/* Shop and Collections */}

        {dropdowns.map((item) => (
          <DropdownItem
            key={item.id}
            item={item}
            activeMenu={activeMenu}
            openMenu={openMenu}
            closeMenu={closeMenu}
            toggleMenu={toggleMenu}
            scheduleClose={scheduleClose}
            clearMenuTimer={clearMenuTimer}
          />
        ))}

        {/* About */}

        <li onMouseEnter={closeMenu}>
          <NavLink
            to="/about"
            onClick={closeMenu}
            className="group type-nav flex min-h-11 items-center font-medium text-ink"
          >
            {({ isActive }) => (
              <span className="relative">
                About

                <span
                  aria-hidden="true"
                  className={`${underlineClass} ${
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  }`}
                />
              </span>
            )}
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default DesktopNav;