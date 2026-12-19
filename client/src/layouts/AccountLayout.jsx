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

  useEffect(() => {
    const previous = document.title;
    document.title = profile ? "Personal Details | Oakly" : "My Account | Oakly";
    return () => { document.title = previous; };
  }, [profile]);

  return (
    <Container className="mx-auto min-h-[60vh] max-w-[1440px] pb-20 md:pb-28">
      <CatalogueHeader title="My Account" breadcrumbs={profile ? profileBreadcrumbs : breadcrumbs} />
      <Grid className="items-start border-t border-warm-grey lg:pt-8">
        <AccountNav />
        <div className="col-span-full min-w-0 pt-5 lg:col-span-8 lg:col-start-5 lg:pt-2">
          <Outlet />
        </div>
      </Grid>
    </Container>
  );
}
