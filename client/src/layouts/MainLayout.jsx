import { Suspense } from "react";
import RouteBoundary from "./RouteBoundary";
import { Outlet, useLocation } from "react-router-dom";

import AnnouncementBar from "../components/layout/header/AnnouncementBar";
import Header from "../components/layout/header/Header";
import Footer from "../components/layout/footer/Footer";

const MainLayout = () => {
  const location = useLocation();

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Accessibility skip link */}

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-ink focus:px-6 focus:py-3 focus:text-ivory"
      >
        Skip to main content
      </a>

      <AnnouncementBar />

      <Header key={location.key} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1"
      >
        <RouteBoundary key={location.pathname}>
          <Suspense fallback={
            <p role="status" className="min-h-[60vh] px-page py-16 text-graphite">
              Loading page...
            </p>
          }>
            <Outlet />
          </Suspense>
        </RouteBoundary>
      </main>

      <Footer />
    </div>
  );
};

export default MainLayout;