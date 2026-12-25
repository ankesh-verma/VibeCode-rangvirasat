import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { buildWhatsAppUrl, formatINR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ArtworkImage, JharokhaFrame } from '../components/IndianMotifs';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage({ slug }: { slug: string }) {
  const {
    products,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    settings,
    paymentConfig,
  } = useStore();

  const product = products.find((p) => p.slug === slug);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif-display text-3xl text-[#142136]">Artwork not found</h1>
        <p className="mt-2 text-sm text-[#4B586E]">
          This piece may have been collected or moved to our archive.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-6 px-6 py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm cursor-pointer"
        >
          Return to Gallery Shop
        </button>
      </div>
    );
  }

  const wished = isWishlisted(product.id);
  const images = product.images.length > 0 ? product.images : [''];
  const activeImage = images[selectedImageIdx] || images[0];
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const related = products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => (a.categoryId === product.categoryId ? -1 : b.categoryId === product.categoryId ? 1 : 0))
    .slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product, qty);
    navigate({ page: 'checkout' });
  };

  const whatsappUrl = buildWhatsAppUrl(
    paymentConfig.whatsappNumber || settings.whatsappNumber,
    `Namaste ${settings.brandName}! I am interested in "${product.title}" (${formatINR(product.price)}, ${product.dimensions}). Could you share availability and framing options?`,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-28 lg:pb-16">
      <button
        type="button"
        onClick={() => navigate({ page: 'shop' })}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B586E] hover:text-[#0F2342] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Gallery Left */}
        <div className="lg:col-span-7 space-y-4">
          <JharokhaFrame variant="arch">
            <div className="aspect-[4/3] bg-[#E6E2D8] overflow-hidden">
              <ArtworkImage
                src={activeImage}
                alt={product.title}
                loading="eager"
                fallbackTitle={product.title}
                className="w-full h-full object-cover"
              />
            </div>
          </JharokhaFrame>

          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-24 aspect-[4/3] rounded-sm overflow-hidden border-2 shrink-0 cursor-pointer transition-colors ${
                    idx === selectedImageIdx ? 'border-[#0F2342]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <ArtworkImage src={img} alt={`${product.title} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module Right */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#0E7C86] tracking-wide">
              {product.categoryName} · {product.authenticity}
            </p>
            <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold capitalize text-[#142136] leading-tight">
              {product.title}
            </h1>
            {product.artistName && (
              <p className="mt-1 text-sm text-[#4B586E]">By {product.artistName}</p>
            )}
          </div>

          <div className="flex items-baseline gap-3 tabular-nums border-b border-[#0F2342]/12 pb-5">
            <span className="text-3xl font-semibold text-[#142136]">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <>
                <span className="text-base text-[#4B586E] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
                <span className="text-xs font-semibold text-[#B8333A]">Save {discountPct}%</span>
              </>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#4B586E] leading-relaxed">
            {product.description}
          </p>

          {/* Specifications */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 py-4 border-y border-[#0F2342]/12 text-sm">
            <div>
              <dt className="text-xs text-[#4B586E]">Dimensions</dt>
              <dd className="font-medium text-[#142136] mt-0.5">{product.dimensions}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4B586E]">Medium</dt>
              <dd className="font-medium text-[#142136] mt-0.5">{product.medium}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4B586E]">Surface / Material</dt>
              <dd className="font-medium text-[#142136] mt-0.5">{product.material}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4B586E]">Origin</dt>
              <dd className="font-medium text-[#142136] mt-0.5">{product.origin}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4B586E]">Framing</dt>
              <dd className="font-medium text-[#142136] mt-0.5">
                {product.framingIncluded ? 'Ready to hang (Canvas / Framed)' : 'Unframed archival sheet'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4B586E]">Availability</dt>
              <dd className="font-medium text-[#0E7C86] mt-0.5 flex items-center gap-1">
                {product.stock > 0 ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> In Stock ({product.stock} available)
                  </>
                ) : (
                  <span className="text-[#B8333A]">Sold Out</span>
                )}
              </dd>
            </div>
          </dl>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#0F2342]/30 rounded-sm bg-[#F4F2EC]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#E6E2D8] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#E6E2D8] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, qty)}
                className="flex-1 h-11 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm hover:bg-[#081529] disabled:bg-[#4B586E]/40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className="w-11 h-11 border border-[#0F2342]/30 rounded-sm flex items-center justify-center text-[#0F2342] hover:bg-[#F4F2EC] cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-[#B8333A] text-[#B8333A]' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="h-11 bg-[#142136] text-[#FAF9F5] text-sm font-medium rounded-sm hover:bg-[#0E7C86] disabled:opacity-40 transition-colors cursor-pointer"
              >
                Buy Now
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 border border-[#0E7C86] text-[#0E7C86] text-sm font-medium rounded-sm hover:bg-[#0E7C86] hover:text-white transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>

          <div className="space-y-2 pt-2 text-xs text-[#4B586E]">
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0E7C86] shrink-0" />
              Original handmade certificate of authenticity included with every artwork.
            </p>
            <p className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#0E7C86] shrink-0" />
              Dispatched within 3–5 business days in moisture-sealed rigid art packaging.
            </p>
          </div>
        </div>
      </div>

      {/* Related Artworks */}
      <section className="mt-16 pt-12 border-t border-[#0F2342]/15">
        <h2 className="font-serif-display text-3xl font-semibold text-[#142136] mb-8">
          Related Artworks
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      {/* Sticky mobile Add to Cart bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF9F5]/96 backdrop-blur-md border-t border-[#0F2342]/20 px-4 py-3 flex items-center justify-between gap-4 shadow-lg">
        <div>
          <p className="text-xs text-[#4B586E] truncate max-w-[140px]">{product.title}</p>
          <p className="text-base font-semibold text-[#142136] tabular-nums">
            {formatINR(product.price)}
          </p>
        </div>
        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product, qty)}
          className="px-6 py-2.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm disabled:opacity-40 cursor-pointer whitespace-nowrap"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
