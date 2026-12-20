import AdminOrders from "../pages/AdminOrders";
import AdminInventory from "../pages/AdminInventory";
import ProductEditor from "../pages/ProductEditor";
import AdminProducts from "../pages/AdminProducts";
import Dashboard from "../pages/AdminDashboard";
import "./admin.css";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { PiSquaresFour, PiArmchair, PiStack, PiPackage, PiArrowUpRight, PiSignOut } from "react-icons/pi";
import Wordmark from "../components/common/Wordmark";
import { useAuth } from "../hooks/useAuth";
import { canOpenAdmin, sections } from "../routes/admin";

const icons = { Dashboard: PiSquaresFour, Products: PiArmchair, Inventory: PiStack, Orders: PiPackage };
const label = "font-mono text-[11px] uppercase tracking-widest text-graphite";
const destination = (path) => path ? "/admin/" + path : "/admin";

export default function AdminLayout({ section }) {
  const { user, logout, pending } = useAuth();
  const [failed, setFailed] = useState(false);

  const { pathname } = useLocation();

  const title = canOpenAdmin(user) ? section.title : "Admin access required";
  useEffect(() => {
    const oldTitle = document.title;
    document.title = title + " | Oakly Admin";
    document.getElementById("admin-title")?.focus({ preventScroll:true });

    return () => { document.title = oldTitle; };
  }, [pathname,title]);

  if (!canOpenAdmin(user)) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <Wordmark className="mb-16 w-28" />
        <h1 className="type-h2">Admin access required</h1>
        <p className="my-5">This account cannot open the admin panel.</p>
        <Link className="underline underline-offset-4" to="/account">Go to my account</Link>
      </main>
    );
  }

  async function signOut() {
    setFailed(false);
    try {
      await logout();
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="oakly-admin min-h-dvh bg-ivory text-ink lg:pl-64">
      <a href="#admin-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-white focus:p-4">Skip to content</a>
      <aside className="border-warm-grey bg-limestone lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:overflow-y-auto lg:border-r">
        <div className="flex h-16 items-center justify-between px-5 lg:h-24 lg:px-7">
          <Link to="/admin" aria-label="Oakly dashboard"><Wordmark className="w-24 lg:w-28" /></Link>
          <span className={label}>Admin</span>
        </div>
        <nav aria-label="Admin" className="grid grid-cols-4 gap-1 px-2 pb-2 lg:mt-8 lg:grid-cols-1 lg:px-4">
          {sections.map(({ title, path }) => {
            const Icon = icons[title];
            return (
              <NavLink key={title} end={!path} to={destination(path)}
                className={({ isActive }) => "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-base " +
                  (isActive ? "bg-ink text-ivory" : "hover:bg-warm-grey")}>
                <Icon size={20} aria-hidden="true" />{title}
              </NavLink>
            );
          })}
        </nav>
        <Link to="/" className="hidden lg:mt-auto lg:flex lg:items-center lg:justify-between lg:border-t lg:border-warm-grey lg:p-7 lg:hover:underline">
          View storefront <PiArrowUpRight aria-hidden="true" />
        </Link>
      </aside>
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-warm-grey px-4 py-2 text-sm sm:px-6 lg:min-h-24 lg:px-10">
        <Link to="/" className="flex min-h-11 items-center gap-1 lg:hidden">Storefront <PiArrowUpRight aria-hidden="true" /></Link>
        <span className={label + " hidden lg:block"}>Store administration</span>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Link to="/account/profile" className="inline-block max-w-20 truncate leading-[44px] hover:underline sm:max-w-64" aria-label={"Profile for " + user.firstName}>{user.firstName}</Link>
          <button type="button" disabled={!!pending} onClick={signOut} className="flex min-h-11 items-center gap-2 hover:underline disabled:opacity-60">
            <PiSignOut size={18} aria-hidden="true" />{pending === "logout" ? "Signing out..." : "Sign out"}
          </button>
        </div>
        {failed && <p className="w-full text-brick" role="alert">Sign out failed. Please try again.</p>}
      </header>
      <main id="admin-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-10 lg:py-12">
        <h1 id="admin-title" tabIndex={-1} className="type-h1 mb-6 lg:mb-8">{section.title}</h1>
        {section.editor ? <ProductEditor key={user.id} /> :
          section.path === "products" ? <AdminProducts key={user.id} /> :
          section.path === "inventory" ? <AdminInventory key={user.id} /> :
          section.orderDetail || section.path === "orders" ? <AdminOrders key={user.id} /> :
          <Dashboard key={user.id} />}
      </main>
    </div>
  );
}






