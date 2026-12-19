import { lazy } from "react";
import { Routes, Route } from "react-router-dom";

import AuthGate from "./AuthGate";
import MainLayout from "../layouts/MainLayout";

import Home from "../pages/Home";
import PlaceholderPage from "../pages/PlaceholderPage";
import NotFound from "../pages/NotFound";

const AccountLayout = lazy(() => import("../layouts/AccountLayout"));
const AccountOverview = lazy(() => import("../pages/AccountOverview"));
const AccountProfile = lazy(() => import("../pages/AccountProfile"));
const Catalogue = lazy(() => import("../pages/Catalogue"));
const ProductDetails = lazy(() => import("../pages/ProductDetails"));
const Cart = lazy(() => import("../pages/Cart"));
const Wishlist = lazy(() => import("../pages/Wishlist"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Homepage */}

        <Route index element={<Home />} />

        {/* Shop */}

        <Route path="shop" element={<Catalogue />} />

        <Route path="shop/:category" element={<Catalogue />} />

        {/* Products */}

        <Route
          path="products/:slug"
          element={<ProductDetails />}
        />

        {/* Collections */}

        <Route
          path="collections"
          element={<PlaceholderPage title="Collections" />}
        />

        <Route
          path="collections/:slug"
          element={<PlaceholderPage title="Collection Details" />}
        />

        {/* General */}

        <Route path="about" element={<PlaceholderPage title="About" />} />

        <Route path="search" element={<Catalogue searchPage />} />

        {/* Shopping */}

        <Route path="wishlist" element={<Wishlist />} />

        <Route
          path="cart"
          element={<Cart />}
        />

        <Route element={<AuthGate guestOnly />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>

        <Route path="account" element={<AuthGate />}>
          <Route element={<AccountLayout />}>
            <Route index element={<AccountOverview />} />
            <Route path="profile" element={<AccountProfile />} />
          </Route>
          <Route path="orders" element={<PlaceholderPage title="My Orders" />} />
          <Route path="orders/:orderId" element={<PlaceholderPage title="Order Details" />} />
        </Route>

        {/* Fallback */}

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
