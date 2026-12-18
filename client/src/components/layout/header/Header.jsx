import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PiList } from "react-icons/pi";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import Container from "../Container";
import Wordmark from "../../common/Wordmark";

import DesktopNav from "./DesktopNav";
import NavActions from "./NavActions";
import MobileMenu from "./MobileMenu";

const Header = () => {
  const [activeMenu, setActiveMenu] = useState(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const headerRef = useRef(null);
  const menuTimer = useRef(null);
  const triggerRef = useRef(null);

  const reduceMotion = useReducedMotion();

  // Desktop navigation

  const clearMenuTimer = useCallback(() => {
    clearTimeout(menuTimer.current);
    menuTimer.current = null;
  }, []);

  const closeMenu = useCallback(() => {
    clearMenuTimer();
    setActiveMenu(null);
  }, [clearMenuTimer]);

  const openMenu = (menu, trigger) => {
    clearMenuTimer();

    triggerRef.current = trigger;

    menuTimer.current = setTimeout(() => {
      setActiveMenu(menu);
    }, 150);
  };

  const toggleMenu = (menu, trigger) => {
    clearMenuTimer();

    triggerRef.current = trigger;

    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const scheduleClose = () => {
    clearMenuTimer();

    menuTimer.current = setTimeout(() => {
      setActiveMenu(null);
    }, 200);
  };

  // Mobile navigation

  const openMobileMenu = () => {
    closeMenu();
    setIsMobileOpen(true);
  };

  const closeMobileMenu = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  // Desktop Escape key and outside click

  useEffect(() => {
    if (!activeMenu) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenu();
        triggerRef.current?.focus();
      }
    };

    const handleOutsideClick = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [activeMenu, closeMenu]);

  // Reset desktop dropdowns on smaller screens

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");

    const handleResize = () => {
      if (!desktop.matches) {
        closeMenu();
      }
    };

    desktop.addEventListener("change", handleResize);

    return () => {
      desktop.removeEventListener("change", handleResize);
      clearMenuTimer();
    };
  }, [closeMenu, clearMenuTimer]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-warm-grey bg-ivory"
    >
      <Container className="flex h-15 items-center justify-between lg:h-18">
        {/* Logo and primary navigation */}

        <div className="flex items-center lg:gap-16">
          <Link
            to="/"
            aria-label="Oakly home"
            onClick={closeMenu}
            onMouseEnter={closeMenu}
            className="flex min-h-11 shrink-0 items-center"
          >
            <Wordmark className="block w-21 text-ink lg:w-25" />
          </Link>

          <DesktopNav
            activeMenu={activeMenu}
            openMenu={openMenu}
            closeMenu={closeMenu}
            toggleMenu={toggleMenu}
            scheduleClose={scheduleClose}
            clearMenuTimer={clearMenuTimer}
          />
        </div>

        {/* Shopping actions and mobile trigger */}

        <div className="flex items-center" onMouseEnter={closeMenu}>
          <NavActions onSearch={closeMenu} />

          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={isMobileOpen}
            aria-controls="mobile-navigation"
            aria-haspopup="dialog"
            onClick={openMobileMenu}
            className="flex size-11 items-center justify-center text-ink transition-opacity duration-200 hover:opacity-60 motion-reduce:transition-none lg:hidden"
          >
            <PiList size={26} aria-hidden="true" />
          </button>
        </div>
      </Container>

      {/* Desktop dropdown backdrop */}

      <AnimatePresence>
        {activeMenu && (
          <motion.div
            key="navigation-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="pointer-events-none absolute inset-x-0 top-full z-10 hidden h-screen bg-ink/15 lg:block"
          />
        )}
      </AnimatePresence>

      {/* Mobile navigation drawer */}

      <MobileMenu isOpen={isMobileOpen} onClose={closeMobileMenu} />
    </header>
  );
};

export default Header;
