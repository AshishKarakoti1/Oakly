import { useLocation } from "react-router-dom";
import ShoppingProvider from "./context/ShoppingProvider";
import AuthProvider from "./context/AuthProvider";
import { CategoriesContext, useCategoryRequest } from "./hooks/useCatalogue";
import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/common/ScrollToTop";
import CartProvider from "./context/CartProvider";
import WishlistProvider from "./context/WishlistProvider";

const App = () => {
  const { pathname } = useLocation();
  const privatePage = /^\/(account|admin|checkout|login|register)(\/|$)/i.test(pathname);
  const categories = useCategoryRequest();
  return (
    <CategoriesContext.Provider value={categories}>
      <AuthProvider>
        <ShoppingProvider>
          <CartProvider>
            <WishlistProvider>
              {privatePage && <meta name="robots" content="noindex" />}
              <ScrollToTop />
              <AppRoutes />
            </WishlistProvider>
          </CartProvider>
        </ShoppingProvider>
      </AuthProvider>
    </CategoriesContext.Provider>
  );
};

export default App;
