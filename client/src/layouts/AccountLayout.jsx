import { useEffect } from "react";
import { Outlet, useMatch } from "react-router-dom";
import AccountNav from "../components/account/AccountNav";
import CatalogueHeader from "../components/catalogue/CatalogueHeader";
import Container from "../components/layout/Container";
import Grid from "../components/layout/Grid";

const breadcrumbs = [
  { label: "Home", path: "/" },
  { label: "My Account", path: "/account" },
];
const profileBreadcrumbs = [
  ...breadcrumbs,
  { label: "Personal Details", path: "/account/profile" },
];

export default function AccountLayout() {
  const profile = Boolean(useMatch("/account/profile"));

  const orders = useMatch("/account/orders/*");
  const detail = useMatch("/account/orders/:orderId");
  const trail = profile ? profileBreadcrumbs : [...breadcrumbs];
  if (orders) trail.push({ label: "My Orders", path: "/account/orders" });
  if (detail) trail.push({ label: "Order Details", path: detail.pathname });
  const title = trail.at(-1).label;

  useEffect(() => {
    const previous = document.title;
    document.title = title + " | Oakly";
    return () => { document.title = previous; };
  }, [title]);

  return (
    <Container className="mx-auto min-h-[60vh] max-w-[1440px] pb-20 md:pb-28">
      <CatalogueHeader title="My Account" breadcrumbs={trail} />
      <Grid className="items-start border-t border-warm-grey lg:pt-8">
        <AccountNav />
        <div className="col-span-full min-w-0 pt-5 lg:col-span-8 lg:col-start-5 lg:pt-2">
          <Outlet />
        </div>
      </Grid>
    </Container>
  );
}
