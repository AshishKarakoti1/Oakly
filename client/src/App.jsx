import { CategoriesContext, useCategoryRequest } from "./hooks/useCatalogue";
import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/common/ScrollToTop";
import CartProvider from "./context/CartProvider";
import WishlistProvider from "./context/WishlistProvider";

const App = () => {
  const categories = useCategoryRequest();
  return (
    <CategoriesContext.Provider value={categories}>
      <CartProvider>
        <WishlistProvider>
          <ScrollToTop />
          <AppRoutes />
        </WishlistProvider>
      </CartProvider>
    </CategoriesContext.Provider>
  );
};

export default App;
