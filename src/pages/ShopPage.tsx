import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

type SortMode = 'popular' | 'price_asc' | 'price_desc' | 'latest';

export function ShopPage() {
  const { products, categories, route, navigate } = useStore();
  const initialCategory = route.page === 'shop' ? route.category || 'all' : 'all';
  const initialSearch = route.page === 'shop' ? route.search || '' : '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [sortBy, setSortBy] = useState<SortMode>('popular');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Sync when navigating between category drawer links
  const activeRouteCategory = route.page === 'shop' ? route.category || 'all' : 'all';
  const activeRouteSearch = route.page === 'shop' ? route.search || '' : '';

  const [lastSyncedKey, setLastSyncedKey] = useState(`${activeRouteCategory}|${activeRouteSearch}`);
  const currentKey = `${activeRouteCategory}|${activeRouteSearch}`;
  if (currentKey !== lastSyncedKey) {
    setLastSyncedKey(currentKey);
    setSelectedCategory(activeRouteCategory);
    setSearchQuery(activeRouteSearch);
  }

  const ceilingPrice = useMemo(() => {
    const highest = Math.max(...products.map((p) => p.price), 15000);
    return Math.ceil(highest / 1000) * 1000;
  }, [products]);

  const effectiveMax = Math.max(maxPrice, 1000);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all') {
        const matchedCat = categories.find((c) => c.slug === selectedCategory);
        if (matchedCat && p.categoryId !== matchedCat.id && p.categoryName !== matchedCat.name) {
          return false;
        }
      }
      if (p.price > effectiveMax && maxPrice < ceilingPrice) {
        return false;
      }
      if (inStockOnly && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.title} ${p.categoryName} ${p.origin} ${p.medium} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'latest':
          return (b.popularity < a.popularity ? 1 : -1);
        case 'popular':
        default:
          return b.popularity - a.popularity;
      }
    });
  }, [products, categories, selectedCategory, searchQuery, effectiveMax, maxPrice, ceilingPrice, inStockOnly, sortBy]);

  const selectCategoryTab = (slug: string) => {
    setSelectedCategory(slug);
    navigate({ page: 'shop', category: slug === 'all' ? undefined : slug, search: searchQuery || undefined });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">Art Catalog</p>
        <h1 className="mt-1 font-serif-display text-4xl sm:text-5xl font-semibold text-[#142136]">
          Shop Handmade Artworks
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#4B586E] max-w-2xl">
          Original Mandala Art, Mithila (Madhubani) paintings, and regional Indian folk art ready
          for insured pan-India delivery.
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
        <button
          type="button"
          onClick={() => selectCategoryTab('all')}
          className={`px-4 py-2 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#0F2342] text-[#FAF9F5]'
              : 'bg-[#F4F2EC] border border-[#0F2342]/20 text-[#142136] hover:bg-[#E6E2D8]'
          }`}
        >
          All Artworks
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => selectCategoryTab(cat.slug)}
            className={`px-4 py-2 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === cat.slug
                ? 'bg-[#0F2342] text-[#FAF9F5]'
                : 'bg-[#F4F2EC] border border-[#0F2342]/20 text-[#142136] hover:bg-[#E6E2D8]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-4 mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[#4B586E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, art form, or origin..."
            className="w-full pl-9 pr-8 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4B586E] hover:text-[#0F2342] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="md:col-span-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs text-[#4B586E]">
            <span className="flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Max Price
            </span>
            <span className="font-semibold text-[#142136] tabular-nums">
              {maxPrice >= ceilingPrice ? 'Any price' : formatINR(maxPrice)}
            </span>
          </div>
          <input
            type="range"
            min={2000}
            max={ceilingPrice}
            step={500}
            value={Math.min(maxPrice, ceilingPrice)}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#0F2342] cursor-pointer"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-3 justify-between md:justify-end">
          <label className="inline-flex items-center gap-1.5 text-xs text-[#142136] whitespace-nowrap cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#0F2342]"
            />
            In stock
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            aria-label="Sort artworks"
            className="px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-xs text-[#142136] focus:outline-none focus:border-[#0F2342]"
          >
            <option value="popular">Sort: Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="latest">Latest Arrivals</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-[#4B586E] mb-5 tabular-nums">
        Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'artwork' : 'artworks'}
      </p>

      {filteredProducts.length === 0 ? (
        <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm py-16 px-6 text-center">
          <p className="font-serif-display text-2xl text-[#142136]">No matching artworks found</p>
          <p className="mt-2 text-sm text-[#4B586E]">
            Try broadening your price filter or searching for another art style.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setMaxPrice(ceilingPrice);
              setInStockOnly(false);
            }}
            className="mt-5 px-5 py-2.5 bg-[#0F2342] text-[#FAF9F5] text-xs font-medium rounded-sm cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
