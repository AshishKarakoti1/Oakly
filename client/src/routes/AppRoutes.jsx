import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import { sections } from "./admin";
import AuthGate from "./AuthGate";
import RouteBoundary from "../layouts/RouteBoundary";
import MainLayout from "../layouts/MainLayout";

import Home from "../pages/Home";
import PlaceholderPage from "../pages/PlaceholderPage";
import NotFound from "../pages/NotFound";

const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const AccountLayout = lazy(() => import("../layouts/AccountLayout"));
const AccountOverview = lazy(() => import("../pages/AccountOverview"));
const AccountOrders = lazy(() => import("../pages/AccountOrders"));
const AccountProfile = lazy(() => import("../pages/AccountProfile"));
const Catalogue = lazy(() => import("../pages/Catalogue"));
const ProductDetails = lazy(() => import("../pages/ProductDetails"));
const OrderConfirmation = lazy(() => import("../pages/OrderConfirmation"));
const Checkout = lazy(() => import("../pages/Checkout"));
const Cart = lazy(() => import("../pages/Cart"));
const Wishlist = lazy(() => import("../pages/Wishlist"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<AuthGate />}>
        {[...sections,
          { path: "orders/:orderId", title: "Order details", orderDetail: true },
          { path: "products/new", title: "New product", editor: true },
          { path: "products/:id/edit", title: "Edit product", editor: true },
        ].map((section) => (
          <Route key={section.title} path={section.path ? "admin/" + section.path : "admin"} element={
            <RouteBoundary>
              <Suspense fallback={<p className="px-page py-16" role="status">Opening admin...</p>}>
                <AdminLayout section={section} />
              </Suspense>
            </RouteBoundary>
          } />
        ))}
        <Route path="checkout/success/:orderId" element={
          <RouteBoundary>
            <Suspense fallback={<p className="px-page py-16" role="status">Opening order...</p>}>
              <OrderConfirmation />
            </Suspense>
          </RouteBoundary>
        } />
        <Route path="checkout" element={
          <RouteBoundary>
            <Suspense fallback={<p className="px-page py-16" role="status">Opening checkout...</p>}>
              <Checkout />
            </Suspense>
          </RouteBoundary>
        } />
      </Route>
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
            <Route path="orders" element={<AccountOrders />} />
            <Route path="orders/:orderId" element={<AccountOrders />} />
            <Route path="profile" element={<AccountProfile />} />
          </Route>


        </Route>

        {/* Fallback */}

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;


