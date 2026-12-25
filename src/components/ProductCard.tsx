import { Heart, ShoppingBag } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { ArtworkImage, JharokhaFrame } from './IndianMotifs';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart, toggleWishlist, isWishlisted } = useStore();
  const wished = isWishlisted(product.id);
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <article className="group flex flex-col bg-[#F4F2EC] traditional-card-frame rounded-sm overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-14px_rgba(15,35,66,0.32)]">
      {/* Rajasthani Jharokha Polished Wooden Frame */}
      <div className="p-3 pb-1.5 bg-[#FAF9F5]">
        <JharokhaFrame variant="card">
          <div className="relative aspect-[4/3] bg-[#E6E2D8] overflow-hidden">
            <button
              type="button"
              onClick={() => navigate({ page: 'product', slug: product.slug })}
              className="block w-full h-full cursor-pointer text-left"
              aria-label={`View ${product.title}`}
            >
              <ArtworkImage
                src={product.images[0]}
                alt={`${product.title} – ${product.categoryName}`}
                fallbackTitle={product.title}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </button>

            {discountPct > 0 && (
              <span className="absolute bottom-2.5 left-2.5 z-20 bg-[#B8333A] text-[#FAF9F5] text-[11px] font-medium px-2.5 py-0.5 rounded-sm tracking-wide shadow-sm">
                {discountPct}% off
              </span>
            )}

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wished ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
              className="absolute bottom-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-[#FAF9F5]/94 hover:bg-[#FAF9F5] text-[#0F2342] flex items-center justify-center shadow-md transition-colors cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${wished ? 'fill-[#B8333A] text-[#B8333A]' : ''}`} />
            </button>
          </div>
        </JharokhaFrame>
      </div>

      {/* Metadata & Actions */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <p className="text-xs text-[#0E7C86] font-medium tracking-wide">
          {product.categoryName} · {product.authenticity === 'Traditional Handmade' ? 'Traditional' : 'Contemporary'}
        </p>

        <button
          type="button"
          onClick={() => navigate({ page: 'product', slug: product.slug })}
          className="mt-1.5 text-left cursor-pointer"
        >
          <h3 className="font-serif-display text-xl font-semibold capitalize text-[#142136] group-hover:text-[#0F2342] transition-colors leading-snug line-clamp-1">
            {product.title}
          </h3>
        </button>

        <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
          <span className="text-base font-semibold text-[#142136]">
            {formatINR(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-[#4B586E] line-through">
              {formatINR(product.compareAtPrice)}
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-[#4B586E]">
          {product.dimensions}
          {product.stock <= 2 && product.stock > 0 ? ` · Only ${product.stock} left` : ''}
          {product.stock <= 0 ? ' · Sold Out' : ''}
        </p>

        <div className="mt-auto pt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'product', slug: product.slug })}
            className="flex-1 py-2.5 px-3 border border-[#0F2342]/30 text-[#0F2342] text-xs font-medium rounded-sm hover:bg-[#0F2342]/8 transition-colors cursor-pointer whitespace-nowrap"
          >
            View Details
          </button>
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, 1)}
            className="flex-1 py-2.5 px-3 bg-[#0F2342] text-[#FAF9F5] text-xs font-medium rounded-sm hover:bg-[#081529] disabled:bg-[#4B586E]/40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
