import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ArtworkImage } from './IndianMotifs';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    settings,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const remainingForFree = Math.max(0, settings.freeShippingThreshold - cartSubtotal);
  const progressPct = Math.min(
    100,
    settings.freeShippingThreshold > 0
      ? (cartSubtotal / settings.freeShippingThreshold) * 100
      : 100,
  );
  const shippingFee =
    cart.length === 0 || cartSubtotal >= settings.freeShippingThreshold
      ? 0
      : settings.flatShippingFee;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="fixed inset-0 bg-[#142136]/55 backdrop-blur-[2px]"
        onClick={() => setCartDrawerOpen(false)}
      />
      <aside className="relative z-10 w-[92vw] max-w-md bg-[#FAF9F5] h-full shadow-2xl flex flex-col border-l border-[#0F2342]/20">
        <div className="px-6 py-5 border-b border-[#0F2342]/15 flex items-center justify-between">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
              Your Collection Bag
            </h2>
            <p className="text-xs text-[#4B586E] mt-0.5 tabular-nums">
              {cartCount} {cartCount === 1 ? 'artwork' : 'artworks'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close cart drawer"
            className="w-10 h-10 flex items-center justify-center rounded-md text-[#142136] hover:bg-[#E6E2D8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shipping threshold bar */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#F4F2EC] border-b border-[#0F2342]/10">
            <p className="text-xs text-[#142136]">
              {remainingForFree === 0
                ? 'You have unlocked complimentary insured shipping across India.'
                : `Add ${formatINR(remainingForFree)} more for complimentary pan-India shipping.`}
            </p>
            <div className="mt-2 h-1.5 w-full bg-[#E9D9BE] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0E7C86] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Line items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#0F2342]/40 mb-3" />
              <p className="font-serif-display text-xl text-[#142136]">Your bag is empty</p>
              <p className="text-sm text-[#4B586E] mt-1 max-w-xs">
                Explore handmade Mandala and Mithila paintings crafted by artisans across India.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate({ page: 'shop' });
                }}
                className="mt-6 px-6 py-2.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm hover:bg-[#081529] cursor-pointer"
              >
                Browse Artworks
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#0F2342]/12">
              {cart.map(({ product, quantity }) => (
                <li key={product.id} className="py-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate({ page: 'product', slug: product.slug });
                    }}
                    className="w-20 h-20 rounded-sm overflow-hidden bg-[#E6E2D8] shrink-0 cursor-pointer"
                  >
                    <ArtworkImage
                      src={product.images[0]}
                      alt={product.title}
                      fallbackTitle={product.title}
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-[#0E7C86]">{product.categoryName}</p>
                    <h3 className="font-serif-display text-lg font-semibold text-[#142136] truncate leading-snug">
                      {product.title}
                    </h3>
                    <p className="text-sm font-semibold text-[#142136] mt-0.5 tabular-nums">
                      {formatINR(product.price * quantity)}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#0F2342]/25 rounded-sm bg-white/60">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease quantity of ${product.title}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#E6E2D8] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          aria-label={`Increase quantity of ${product.title}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#E6E2D8] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.title}`}
                        className="p-2 text-[#4B586E] hover:text-[#0F2342] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer totals */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#0F2342]/15 bg-[#F4F2EC] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#4B586E]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#142136]">
                  {formatINR(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#4B586E]">
                <span>Insured Pan-India Shipping</span>
                <span className="tabular-nums font-medium text-[#142136]">
                  {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#0F2342]/12 flex justify-between text-base font-semibold text-[#142136]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatINR(cartSubtotal + shippingFee)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate({ page: 'checkout' });
                }}
                className="w-full py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm hover:bg-[#081529] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate({ page: 'cart' });
                }}
                className="w-full py-2.5 border border-[#0F2342]/30 text-[#0F2342] text-xs font-medium rounded-sm hover:bg-[#0F2342]/8 transition-colors cursor-pointer"
              >
                View Full Cart &amp; Apply Coupon
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
