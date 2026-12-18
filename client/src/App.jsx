import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/common/ScrollToTop";
import CartProvider from "./context/CartProvider";
import WishlistProvider from "./context/WishlistProvider";

const App = () => {
  return (
    <CartProvider>
      <WishlistProvider>
        <ScrollToTop />
        <AppRoutes />
      </WishlistProvider>
    </CartProvider>
  );
};

export default App;
