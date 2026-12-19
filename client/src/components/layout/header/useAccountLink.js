import { useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { safeReturnTo } from "../../../routes/authNavigation";

export function useAccountLink() {
  const { status } = useAuth();
  const { pathname, search, hash, state } = useLocation();

  if (status !== "guest") {
    return {
      path: "/account",
      label: status === "authenticated" ? "My Account" : "Account",
    };
  }

  const onAuthPage = /^\/(login|register)\/?$/i.test(pathname);
  const returnTo = safeReturnTo(
    onAuthPage ? state?.returnTo : pathname + search + hash,
  );

  return { path: "/login", label: "Sign In", state: { returnTo } };
}
