import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import ProductDetails from "../pages/ProductDetails";
import Home from "../pages/Home";
import Wishlist from "../pages/Wishlist";
import Cart from "../pages/Cart";
import Catalogue from "../pages/Catalogue";
import PlaceholderPage from "../pages/PlaceholderPage";
import NotFound from "../pages/NotFound";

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

        {/* Authentication */}

        <Route path="login" element={<PlaceholderPage title="Login" />} />

        <Route path="register" element={<PlaceholderPage title="Register" />} />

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
