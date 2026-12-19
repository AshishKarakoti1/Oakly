import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import Container from "../components/layout/Container";
import { useAuth } from "../hooks/useAuth";
import { routeAccess, safeReturnTo } from "./authNavigation";

export default function AuthGate({ guestOnly = false }) {
  const { status, pending, restore } = useAuth();
  const location = useLocation();
  const access = routeAccess(status, guestOnly);

  if (access === "wait") {
    return (
      <Container className="min-h-[55vh] py-section">
        <p role="status" className="type-body text-graphite">Checking your session...</p>
      </Container>
    );
  }

  if (access === "retry") {
    const busy = pending === "restore";
    return (
      <Container className="min-h-[55vh] py-section">
        <h1 className="type-h2">We couldn't check your session</h1>
        <p className="type-body mt-4 text-graphite" role="status">
          {busy ? "Checking again..." : "Try again or keep browsing and return later."}
        </p>
        <div className="type-nav mt-8 flex flex-wrap items-center gap-6">
          <button
            type="button"
            disabled={busy}
            className="min-h-12 bg-ink px-7 text-ivory disabled:opacity-60"
            onClick={() => restore().catch(() => {})}
          >
            {busy ? "Checking..." : "Try again"}
          </button>
          <Link to="/shop" className="inline-flex min-h-12 items-center underline underline-offset-4">
            Continue shopping
          </Link>
        </div>
      </Container>
    );
  }

  if (access === "login") {
    const returnTo = safeReturnTo(location.pathname + location.search + location.hash);
    return <Navigate replace to="/login" state={{ returnTo }} />;
  }
  if (access === "return") {
    return <Navigate replace to={safeReturnTo(location.state?.returnTo)} />;
  }
  return <Outlet />;
}
