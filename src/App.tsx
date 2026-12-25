import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { HeaderDrawer } from './components/HeaderDrawer';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { CustomOrderPage } from './pages/CustomOrderPage';
import { OrdersPage, WishlistPage } from './pages/OrdersWishlistPages';
import { AboutPage, ContactPage } from './pages/EditorialPages';
import { AdminPage } from './pages/AdminPage';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-[#F4F2EC] border border-[#0F2342]/20 rounded-sm p-8 space-y-4">
            <h1 className="font-serif-display text-3xl font-semibold text-[#0F2342]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#4B586E]">
              Please refresh the page to continue exploring Rangvirasat.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm cursor-pointer"
            >
              Reload Gallery
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ToastBanner() {
  const { toast } = useStore();
  if (!toast) return null;
  const bg =
    toast.tone === 'error'
      ? 'bg-[#0F2342] text-[#FAF9F5]'
      : toast.tone === 'info'
      ? 'bg-[#142136] text-[#FAF9F5]'
      : 'bg-[#0E7C86] text-white';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-5 py-3 rounded-sm shadow-xl text-xs sm:text-sm font-medium ${bg}`}
    >
      {toast.message}
    </div>
  );
}

function AppShell() {
  const { route } = useStore();

  let content: ReactNode;
  switch (route.page) {
    case 'home':
      content = <HomePage />;
      break;
    case 'shop':
      content = <ShopPage />;
      break;
    case 'product':
      content = <ProductDetailPage slug={route.slug} />;
      break;
    case 'cart':
      content = <CartCheckoutPage mode="cart" />;
      break;
    case 'checkout':
      content = <CartCheckoutPage mode="checkout" />;
      break;
    case 'custom-order':
      content = <CustomOrderPage />;
      break;
    case 'orders':
      content = <OrdersPage />;
      break;
    case 'wishlist':
      content = <WishlistPage />;
      break;
    case 'about':
      content = <AboutPage />;
      break;
    case 'contact':
      content = <ContactPage />;
      break;
    case 'admin':
      content = <AdminPage />;
      break;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#142136]">
      <HeaderDrawer />
      <main className="flex-1">{content}</main>
      <Footer />
      <CartDrawer />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
