import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import Home from "../pages/Home";
import PlaceholderPage from "../pages/PlaceholderPage";
import NotFound from "../pages/NotFound";

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Homepage */}

        <Route index element={<Home />} />

        {/* Shop */}

        <Route
          path="shop"
          element={<PlaceholderPage title="Shop" />}
        />

        <Route
          path="shop/:category"
          element={<PlaceholderPage title="Category" />}
        />

        {/* Products */}

        <Route
          path="products/:slug"
          element={<PlaceholderPage title="Product Details" />}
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

        <Route
          path="about"
          element={<PlaceholderPage title="About" />}
        />

        <Route
          path="search"
          element={<PlaceholderPage title="Search" />}
        />

        {/* Shopping */}

        <Route
          path="wishlist"
          element={<PlaceholderPage title="Wishlist" />}
        />

        <Route
          path="cart"
          element={<PlaceholderPage title="Shopping Cart" />}
        />

        <Route
          path="checkout"
          element={<PlaceholderPage title="Checkout" />}
        />

        {/* Authentication */}

        <Route
          path="login"
          element={<PlaceholderPage title="Login" />}
        />

        <Route
          path="register"
          element={<PlaceholderPage title="Register" />}
        />

        {/* Account */}

        <Route
          path="account"
          element={<PlaceholderPage title="My Account" />}
        />

        <Route
          path="account/orders"
          element={<PlaceholderPage title="My Orders" />}
        />

        <Route
          path="account/orders/:orderId"
          element={<PlaceholderPage title="Order Details" />}
        />

        {/* Fallback */}

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;