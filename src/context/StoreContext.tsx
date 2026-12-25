import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
  DEFAULT_STORE_SETTINGS,
} from '../data/catalog';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from '../lib/firebase';
import type {
  AppRoute,
  CartItem,
  Category,
  Product,
  ReviewRecord,
  StoreSettings,
} from '../types';

const CART_STORAGE_KEY = 'rangvirasat_cart_v1';
const WISHLIST_STORAGE_KEY = 'rangvirasat_wishlist_v1';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface PaymentConfig {
  razorpayConfigured: boolean;
  razorpayKeyId: string | null;
  whatsappNumber: string;
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  reviews: ReviewRecord[];
  catalogLoading: boolean;
  catalogSource: 'firestore' | 'default';
  refreshCatalog: () => Promise<void>;
  seedInitialCatalog: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  paymentConfig: PaymentConfig;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function parsePathname(pathname: string, searchStr: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(searchStr);

  if (clean === '/' || clean === '/home') return { page: 'home' };
  if (clean === '/shop') {
    return {
      page: 'shop',
      category: params.get('category') || undefined,
      search: params.get('q') || undefined,
    };
  }
  if (clean.startsWith('/product/')) {
    const slug = decodeURIComponent(clean.slice('/product/'.length));
    if (slug) return { page: 'product', slug };
  }
  if (clean === '/custom-order') return { page: 'custom-order' };
  if (clean === '/cart') return { page: 'cart' };
  if (clean === '/checkout') return { page: 'checkout' };
  if (clean === '/orders') return { page: 'orders' };
  if (clean === '/wishlist') return { page: 'wishlist' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/admin') return { page: 'admin' };
  return { page: 'home' };
}

function routeToPath(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'shop': {
      const params = new URLSearchParams();
      if (route.category && route.category !== 'all') params.set('category', route.category);
      if (route.search) params.set('q', route.search);
      const q = params.toString();
      return q ? `/shop?${q}` : '/shop';
    }
    case 'product':
      return `/product/${encodeURIComponent(route.slug)}`;
    case 'custom-order':
      return '/custom-order';
    case 'cart':
      return '/cart';
    case 'checkout':
      return '/checkout';
    case 'orders':
      return '/orders';
    case 'wishlist':
      return '/wishlist';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
  }
}

function safeLoadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        item.product &&
        typeof item.product.id === 'string' &&
        typeof item.product.price === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function safeLoadWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() =>
    parsePathname(window.location.pathname, window.location.search),
  );
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminDocExists, setAdminDocExists] = useState(false);

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [reviews, setReviews] = useState<ReviewRecord[]>(DEFAULT_REVIEWS);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogSource, setCatalogSource] = useState<'firestore' | 'default'>('default');

  const [cart, setCart] = useState<CartItem[]>(() => safeLoadCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => safeLoadWishlist());
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
    razorpayConfigured: false,
    razorpayKeyId: null,
    whatsappNumber: DEFAULT_STORE_SETTINGS.whatsappNumber,
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3200);
    },
    [],
  );

  const navigate = useCallback((next: AppRoute) => {
    const nextUrl = routeToPath(next);
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setRoute(next);
    setDrawerOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathname(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update SEO document title & description dynamically per route
  useEffect(() => {
    const brand = settings.brandName || 'Rangvirasat';
    let title = `${brand} – Handmade Mandala & Mithila Paintings`;
    let desc =
      'Discover authentic handmade Mandala Art, Mithila (Madhubani) paintings, and traditional Indian folk art delivered across India.';

    if (route.page === 'shop') {
      const cat = categories.find((c) => c.slug === route.category);
      title = cat ? `${cat.name} | ${brand}` : `Shop Handmade Indian Art | ${brand}`;
      desc = cat
        ? cat.description
        : `Browse original Mandala Art, Mithila paintings, Warli, and Pattachitra artworks at ${brand}.`;
    } else if (route.page === 'product') {
      const prod = products.find((p) => p.slug === route.slug);
      if (prod) {
        title = `${prod.title} – ${prod.categoryName} | ${brand}`;
        desc = prod.description.slice(0, 155);
      }
    } else if (route.page === 'custom-order') {
      title = `Commission Custom Artwork | ${brand}`;
      desc = 'Request bespoke handmade Mandala Art or Mithila paintings tailored to your size, colors, and budget.';
    } else if (route.page === 'about') {
      title = `About the Artist & Craft | ${brand}`;
      desc = 'Meet the artisans behind Rangvirasat preserving traditional Indian Mandala and Mithila painting heritage.';
    } else if (route.page === 'contact') {
      title = `Contact Us | ${brand}`;
    } else if (route.page === 'orders') {
      title = `My Orders | ${brand}`;
    } else if (route.page === 'wishlist') {
      title = `Saved Wishlist | ${brand}`;
    } else if (route.page === 'checkout') {
      title = `Checkout | ${brand}`;
    } else if (route.page === 'admin') {
      title = `Gallery Admin Studio | ${brand}`;
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [route, settings.brandName, categories, products]);

  // Persist cart locally
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Fetch payment configuration status from backend
  useEffect(() => {
    fetch('/api/config/payments')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.razorpayConfigured === 'boolean') {
          setPaymentConfig({
            razorpayConfigured: data.razorpayConfigured,
            razorpayKeyId: data.razorpayKeyId || null,
            whatsappNumber: data.whatsappNumber || DEFAULT_STORE_SETTINGS.whatsappNumber,
          });
        }
      })
      .catch(() => {
        // Keep defaults
      });
  }, []);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [settingsSnap, catSnap, prodSnap, revSnap] = await Promise.all([
        getDoc(doc(db, 'storeSettings', 'brand')),
        getDocs(query(collection(db, 'categories'), orderBy('order', 'asc'), limit(30))),
        getDocs(query(collection(db, 'products'), limit(100))),
        getDocs(query(collection(db, 'reviews'), limit(30))),
      ]);

      let hasRemote = false;

      if (settingsSnap.exists()) {
        const s = settingsSnap.data() as StoreSettings;
        setSettings({
          ...DEFAULT_STORE_SETTINGS,
          ...s,
        });
        hasRemote = true;
      }

      if (!catSnap.empty) {
        setCategories(
          catSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) })),
        );
        hasRemote = true;
      }

      if (!prodSnap.empty) {
        setProducts(
          prodSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })),
        );
        hasRemote = true;
      }

      if (!revSnap.empty) {
        setReviews(
          revSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRecord, 'id'>) })),
        );
      }

      setCatalogSource(hasRemote ? 'firestore' : 'default');
    } catch (error) {
      console.warn('Using bundled default catalog until Firestore is accessible:', error);
      setCatalogSource('default');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  // Boot connection check + initial catalog read
  useEffect(() => {
    testConnection().catch(() => undefined);
    refreshCatalog();
  }, [refreshCatalog]);

  // Auth listener + wishlist sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setAdminDocExists(false);
        setWishlistIds(safeLoadWishlist());
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setAdminDocExists(adminSnap.exists());
      } catch {
        setAdminDocExists(false);
      }

      try {
        const wlSnap = await getDocs(
          query(collection(db, 'users', currentUser.uid, 'wishlist'), limit(100)),
        );
        const remoteIds = wlSnap.docs.map((d) => d.id);
        setWishlistIds(remoteIds);
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(remoteIds));
      } catch (err) {
        console.warn('Could not sync remote wishlist:', err);
      }
    });
    return unsubscribe;
  }, []);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === ADMIN_EMAIL || adminDocExists;
  }, [user, adminDocExists]);

  const signIn = useCallback(async () => {
    try {
      const cred = await signInWithGoogle();
      showToast(`Welcome, ${cred.user.displayName || 'Collector'}`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Could not complete Google sign-in. Please try again.', 'error');
      }
    }
  }, [showToast]);

  const signOut = useCallback(async () => {
    await signOutUser();
    showToast('Signed out safely.', 'info');
  }, [showToast]);

  const seedInitialCatalog = useCallback(async () => {
    if (!user || !isAdmin) {
      showToast('Admin sign-in required to seed the catalog.', 'error');
      return;
    }
    try {
      const batch = writeBatch(db);
      const now = serverTimestamp();

      batch.set(doc(db, 'storeSettings', 'brand'), {
        ...DEFAULT_STORE_SETTINGS,
        updatedAt: now,
      });

      for (const cat of DEFAULT_CATEGORIES) {
        const { id, ...rest } = cat;
        batch.set(doc(db, 'categories', id), { ...rest, updatedAt: now });
      }

      for (const prod of DEFAULT_PRODUCTS) {
        const { id, ...rest } = prod;
        const payload: Record<string, unknown> = {
          ...rest,
          createdAt: now,
          updatedAt: now,
        };
        if (payload.compareAtPrice === undefined) delete payload.compareAtPrice;
        if (payload.artistName === undefined) delete payload.artistName;
        if (payload.framingIncluded === undefined) delete payload.framingIncluded;
        batch.set(doc(db, 'products', id), payload);
      }

      for (const rev of DEFAULT_REVIEWS) {
        const { id, ...rest } = rev;
        batch.set(doc(db, 'reviews', id), { ...rest, createdAt: now });
      }

      batch.set(doc(db, 'coupons', 'VIRASAT10'), {
        code: 'VIRASAT10',
        discountPercent: 10,
        maxDiscount: 1500,
        minOrderAmount: 2500,
        active: true,
        updatedAt: now,
      });

      await batch.commit();
      await refreshCatalog();
      showToast('Gallery catalog & VIRASAT10 coupon saved to Firestore.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products/seed');
    }
  }, [user, isAdmin, refreshCatalog, showToast]);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (product.stock <= 0) {
        showToast('This original artwork is currently sold out.', 'error');
        return;
      }
      setCart((prev) => {
        const idx = prev.findIndex((item) => item.product.id === product.id);
        if (idx >= 0) {
          const nextQty = Math.min(product.stock, prev[idx].quantity + quantity);
          const copy = [...prev];
          copy[idx] = { product, quantity: nextQty };
          return copy;
        }
        return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
      });
      showToast(`Added "${product.title}" to cart.`, 'success');
      setCartDrawerOpen(true);
    },
    [showToast],
  );

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((item) => item.product.id !== productId);
      return prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(Math.max(1, quantity), Math.max(1, item.product.stock)) }
          : item,
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      const next = exists
        ? wishlistIds.filter((id) => id !== productId)
        : [...wishlistIds, productId];
      setWishlistIds(next);
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/wishlist/${productId}`;
        try {
          if (exists) {
            await deleteDoc(doc(db, 'users', user.uid, 'wishlist', productId));
          } else {
            await setDoc(doc(db, 'users', user.uid, 'wishlist', productId), {
              productId,
              createdAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, exists ? OperationType.DELETE : OperationType.CREATE, path);
        }
      }
    },
    [wishlistIds, user, showToast],
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      user,
      authReady,
      isAdmin,
      signIn,
      signOut,
      settings,
      categories,
      products,
      reviews,
      catalogLoading,
      catalogSource,
      refreshCatalog,
      seedInitialCatalog,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      paymentConfig,
      drawerOpen,
      setDrawerOpen,
      cartDrawerOpen,
      setCartDrawerOpen,
      searchOpen,
      setSearchOpen,
      toast,
      showToast,
    }),
    [
      route,
      navigate,
      user,
      authReady,
      isAdmin,
      signIn,
      signOut,
      settings,
      categories,
      products,
      reviews,
      catalogLoading,
      catalogSource,
      refreshCatalog,
      seedInitialCatalog,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      paymentConfig,
      drawerOpen,
      cartDrawerOpen,
      searchOpen,
      toast,
      showToast,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
