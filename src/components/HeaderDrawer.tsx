import { useState, type FormEvent } from 'react';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X,
  User,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL } from './IndianMotifs';

export function HeaderDrawer() {
  const {
    settings,
    route,
    navigate,
    cartCount,
    wishlistIds,
    drawerOpen,
    setDrawerOpen,
    setCartDrawerOpen,
    searchOpen,
    setSearchOpen,
    user,
    isAdmin,
    signIn,
    signOut,
  } = useStore();

  const [searchInput, setSearchInput] = useState('');
  const [bannerVisible, setBannerVisible] = useState(true);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ page: 'shop', search: searchInput.trim() || undefined });
    setSearchInput('');
  };

  const navItems: { label: string; action: () => void; active?: boolean }[] = [
    { label: 'Home', action: () => navigate({ page: 'home' }), active: route.page === 'home' },
    { label: 'About Artist', action: () => navigate({ page: 'about' }), active: route.page === 'about' },
    {
      label: 'Mandala Art',
      action: () => navigate({ page: 'shop', category: 'mandala-art' }),
      active: route.page === 'shop' && route.category === 'mandala-art',
    },
    {
      label: 'Mithila Paintings',
      action: () => navigate({ page: 'shop', category: 'mithila-paintings' }),
      active: route.page === 'shop' && route.category === 'mithila-paintings',
    },
    {
      label: 'Indian Art Collection',
      action: () => navigate({ page: 'shop', category: 'indian-folk-art' }),
      active: route.page === 'shop' && route.category === 'indian-folk-art',
    },
    {
      label: 'Shop All',
      action: () => navigate({ page: 'shop' }),
      active: route.page === 'shop' && !route.category,
    },
    {
      label: 'Custom Artwork',
      action: () => navigate({ page: 'custom-order' }),
      active: route.page === 'custom-order',
    },
    {
      label: 'Contact Us',
      action: () => navigate({ page: 'contact' }),
      active: route.page === 'contact',
    },
    {
      label: 'My Orders',
      action: () => navigate({ page: 'orders' }),
      active: route.page === 'orders',
    },
  ];

  return (
    <>
      <div className="sticky top-0 z-40">
        {bannerVisible && settings.announcement && (
          <div className="bg-[#0F2342] text-[#FAF9F5] text-xs px-4 h-9 flex items-center justify-center relative">
            <p className="truncate pr-6 tracking-wide">{settings.announcement}</p>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Dismiss announcement"
              className="absolute right-3 p-1 text-[#FAF9F5]/80 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <header className="bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#0F2342]/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            {/* Left: Hamburger + Brand */}
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="w-10 h-10 flex items-center justify-center rounded-md text-[#142136] hover:bg-[#E6E2D8] transition-colors cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                aria-label={`${settings.brandName} Home`}
                className="flex items-center text-left cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2342] rounded-sm"
              >
                <img
                  src={BRAND_LOGO_URL}
                  alt={`${settings.brandName} – Explore · Learn · Buy`}
                  className="h-11 sm:h-12 w-auto object-contain mix-blend-multiply"
                />
              </button>
            </div>

            {/* Center: Desktop quick links */}
            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#142136]">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'mandala-art' })}
                className="hover:text-[#0F2342] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Mandala
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'mithila-paintings' })}
                className="hover:text-[#0F2342] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Mithila
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className="hover:text-[#0F2342] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Shop All
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'custom-order' })}
                className="hover:text-[#0F2342] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Custom Art
              </button>
            </nav>

            {/* Right: Search, Wishlist, Cart */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search artworks"
                className="w-10 h-10 flex items-center justify-center rounded-md text-[#142136] hover:bg-[#E6E2D8] hover:text-[#0F2342] transition-colors cursor-pointer"
              >
                <Search className="w-[19px] h-[19px]" />
              </button>

              <button
                type="button"
                onClick={() => navigate({ page: 'wishlist' })}
                aria-label="Wishlist"
                className="relative w-10 h-10 flex items-center justify-center rounded-md text-[#142136] hover:bg-[#E6E2D8] hover:text-[#0F2342] transition-colors cursor-pointer"
              >
                <Heart className="w-[19px] h-[19px]" />
                {wishlistIds.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0E7C86] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label="Shopping cart"
                className="relative w-10 h-10 flex items-center justify-center rounded-md text-[#142136] hover:bg-[#E6E2D8] hover:text-[#0F2342] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-[19px] h-[19px]" />
                {cartCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0F2342] text-[#FAF9F5] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="border-t border-[#0F2342]/10 bg-[#F4F2EC] px-4 py-3">
              <form
                onSubmit={handleSearchSubmit}
                className="max-w-2xl mx-auto flex items-center gap-2"
              >
                <Search className="w-4 h-4 text-[#4B586E] shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search Mandala, Mithila, Peacock, Warli, Pattachitra..."
                  className="flex-1 bg-transparent text-sm text-[#142136] placeholder:text-[#4B586E] focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#0F2342] text-[#FAF9F5] text-xs font-medium rounded-sm hover:bg-[#081529] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </header>
        <div className="ethnic-border-top opacity-70" />
      </div>

      {/* Slide-out Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-[#142136]/55 backdrop-blur-[2px] transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[86vw] max-w-sm bg-[#FAF9F5] h-full shadow-2xl flex flex-col border-r border-[#0F2342]/20">
            <div className="px-6 py-4 border-b border-[#0F2342]/15 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                aria-label={`${settings.brandName} Home`}
                className="cursor-pointer focus-visible:outline-none"
              >
                <img
                  src={BRAND_LOGO_URL}
                  alt={settings.brandName}
                  className="h-14 w-auto object-contain mix-blend-multiply"
                />
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 flex items-center justify-center rounded-md text-[#142136] hover:bg-[#E6E2D8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-0.5">
                {navItems.map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={item.action}
                      className={`w-full text-left px-4 py-3 text-base rounded-sm transition-colors flex items-center justify-between cursor-pointer ${
                        item.active
                          ? 'bg-[#0F2342] text-[#FAF9F5] font-medium'
                          : 'text-[#142136] hover:bg-[#E6E2D8]'
                      }`}
                    >
                      <span className="font-serif-display text-lg tracking-wide">{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-5 border-t border-[#0F2342]/15 space-y-2 px-2">
                {user ? (
                  <>
                    <div className="px-2 py-2 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#0F2342] text-[#FAF9F5] flex items-center justify-center text-sm font-semibold shrink-0">
                        {(user.displayName || user.email || 'U')[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#142136] truncate">
                          {user.displayName || 'Collector'}
                        </p>
                        <p className="text-xs text-[#4B586E] truncate">{user.email}</p>
                      </div>
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'admin' })}
                        className="w-full px-3 py-2.5 text-sm font-medium text-[#0E7C86] bg-[#0E7C86]/10 hover:bg-[#0E7C86]/20 rounded-sm flex items-center gap-2.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Admin Studio Dashboard
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={async () => {
                        await signOut();
                        setDrawerOpen(false);
                      }}
                      className="w-full px-3 py-2.5 text-sm text-[#4B586E] hover:text-[#0F2342] hover:bg-[#E6E2D8] rounded-sm flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      await signIn();
                      setDrawerOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-sm font-medium bg-[#142136] text-[#FAF9F5] hover:bg-[#0F2342] transition-colors rounded-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    Sign in with Google
                  </button>
                )}

                {!user && (
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'admin' })}
                    className="w-full px-3 py-2 text-xs text-[#4B586E] hover:text-[#0F2342] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin Login
                  </button>
                )}
              </div>
            </nav>

            <div className="px-6 py-4 border-t border-[#0F2342]/15 bg-[#F4F2EC] text-xs text-[#4B586E]">
              Pan-India insured delivery · {settings.phone}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
