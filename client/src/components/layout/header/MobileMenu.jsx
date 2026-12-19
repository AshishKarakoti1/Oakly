import { useAccountLink } from "./useAccountLink";
import { useWishlist } from "../../../hooks/useWishlist";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  PiX,
  PiPlus,
  PiMinus,
  PiHeart,
  PiUser,
  PiArrowUpRight,
} from "react-icons/pi";

import { motion, useReducedMotion } from "motion/react";

import Wordmark from "../../common/Wordmark";
import { shopCategories, collections } from "../../../data/navigation";

// Reusable accordion

const MobileAccordion = ({ id, title, activeSection, onToggle, children }) => {
  const isOpen = activeSection === id;
  const reduceMotion = useReducedMotion();

  return (
    <div className="border-b border-warm-grey">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`mobile-${id}`}
        onClick={() => onToggle(id)}
        className="flex min-h-18 w-full items-center justify-between text-left text-2xl font-medium text-ink"
      >
        {title}

        {isOpen ? (
          <PiMinus size={22} aria-hidden="true" />
        ) : (
          <PiPlus size={22} aria-hidden="true" />
        )}
      </button>

      <motion.div
        id={`mobile-${id}`}
        initial={false}
        animate={{
          height: isOpen ? "auto" : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.25,
          ease: [0.25, 0.1, 0.25, 1],
        }}
        inert={!isOpen}
        className="overflow-hidden"
      >
        <div className="px-1 pb-6 pt-1">{children}</div>
      </motion.div>
    </div>
  );
};

// Mobile navigation drawer

const MobileMenu = ({ isOpen, onClose }) => {
  const account = useAccountLink();
  const { wishlistCount } = useWishlist();
  const dialogRef = useRef(null);

  const [activeSection, setActiveSection] = useState(null);

  const toggleSection = (section) => {
    setActiveSection((prev) => (prev === section ? null : section));
  };

  // Open and close dialog instantly

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      setActiveSection(null);
    }
  }, [isOpen]);

  // Prevent background scrolling

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Close when switching to desktop

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");

    const handleResize = () => {
      if (desktop.matches) {
        onClose();
      }
    };

    desktop.addEventListener("change", handleResize);

    return () => {
      desktop.removeEventListener("change", handleResize);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      id="mobile-navigation"
      aria-label="Mobile navigation"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-ink backdrop:bg-transparent"
    >
      {/* Backdrop */}

      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-ink/30"
      />

      {/* Drawer */}

      <div className="absolute inset-y-0 right-0 flex h-dvh w-full flex-col bg-ivory md:w-[420px]">
        {/* Drawer header */}

        <div className="flex min-h-15 shrink-0 items-center justify-between border-b border-warm-grey px-page">
          <Link
            to="/"
            aria-label="Oakly home"
            onClick={onClose}
            className="flex min-h-11 items-center"
          >
            <Wordmark className="block w-21 text-ink" />
          </Link>

          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="flex size-11 items-center justify-center text-ink"
          >
            <PiX size={26} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable navigation */}

        <nav
          aria-label="Mobile menu"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-page pb-10"
        >
          {/* Shop */}

          <MobileAccordion
            id="shop"
            title="Shop"
            activeSection={activeSection}
            onToggle={toggleSection}
          >
            <div className="flex flex-col gap-6">
              {shopCategories.map((category) => (
                <div key={category.title}>
                  <h2 className="type-utility mb-2 text-graphite">
                    {category.title}
                  </h2>

                  <ul>
                    {category.links.map((link) => (
                      <li key={link.path}>
                        <Link
                          to={link.path}
                          onClick={onClose}
                          className="flex min-h-11 items-center text-base text-ink"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </MobileAccordion>

          {/* Collections */}

          <MobileAccordion
            id="collections"
            title="Collections"
            activeSection={activeSection}
            onToggle={toggleSection}
          >
            <ul>
              {collections.map((collection) => (
                <li key={collection.id}>
                  <Link
                    to={collection.path}
                    onClick={onClose}
                    className="flex min-h-11 items-center justify-between text-base text-ink"
                  >
                    {collection.title}

                    <PiArrowUpRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}

              <li>
                <Link
                  to="/collections"
                  onClick={onClose}
                  className="flex min-h-11 items-center text-base font-medium underline underline-offset-4"
                >
                  View All Collections
                </Link>
              </li>
            </ul>
          </MobileAccordion>

          {/* About */}

          <Link
            to="/about"
            onClick={onClose}
            className="flex min-h-18 items-center justify-between border-b border-warm-grey text-2xl font-medium text-ink"
          >
            About
            <PiArrowUpRight size={22} aria-hidden="true" />
          </Link>

          {/* Secondary navigation */}

          <div className="mt-8 flex flex-col gap-2">
            <Link
              to="/wishlist"
              onClick={onClose}
              className="flex min-h-11 items-center gap-3 text-base text-ink"
            >
              <PiHeart size={22} aria-hidden="true" />
              Wishlist{wishlistCount > 0 && " (" + wishlistCount + ")"}
            </Link>

            <Link
              to={account.path}
              state={account.state}
              onClick={onClose}
              className="flex min-h-11 items-center gap-3 text-base text-ink"
            >
              <PiUser size={22} aria-hidden="true" />
              {account.label}
            </Link>
          </div>
        </nav>

        {/* Drawer footer */}

        <div className="shrink-0 border-t border-warm-grey px-page py-5">
          <p className="type-utility text-graphite">
            Furniture for everyday living.
          </p>
        </div>
      </div>
    </dialog>
  );
};

export default MobileMenu;