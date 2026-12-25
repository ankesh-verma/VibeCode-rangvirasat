import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Package,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Award,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ART_IMAGES, HERITAGE_REGIONS } from '../data/catalog';
import { db } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import { HeroCarousel } from '../components/HeroCarousel';
import {
  ArtworkImage,
  JharokhaFrame,
  LotusDivider,
  RegionPatternTile,
  TraditionalCornerFlourish,
} from '../components/IndianMotifs';
import { ProductCard } from '../components/ProductCard';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Palette,
    title: '100% Handmade Artwork',
    text: 'Every line, lotus petal, and dotwork layer is painted by hand without mass printing.',
  },
  {
    icon: Sparkles,
    title: 'Unique Heirloom Designs',
    text: 'Collector editions blending sacred Mandala symmetry and Mithila storytelling.',
  },
  {
    icon: Award,
    title: 'Archival Museum Quality',
    text: 'Crafted using 300 GSM handmade cotton paper, treated khadi cloth, and natural pigments.',
  },
  {
    icon: ShieldCheck,
    title: 'Customization Available',
    text: 'Tailored dimensions, Vastu palettes, wedding Kohbars, and bespoke housewarming gifts.',
  },
  {
    icon: Package,
    title: 'Safe Rigid Packaging',
    text: 'Acid-free tissue interleaving, moisture wrap, and triple-walled reinforced art crates.',
  },
  {
    icon: Truck,
    title: 'Delivery Across India',
    text: 'Insured courier dispatch to all major cities and serviceable PIN codes nationwide.',
  },
];

const GALLERY_MOSAIC = [
  { image: ART_IMAGES.mandalaRoyal, caption: 'Gold foil dotwork in progress', slug: 'sacred-lotus-mandala' },
  { image: ART_IMAGES.mithilaPeacock, caption: 'Mayur Kadamba natural dyes', slug: 'mayur-kadamba-mithila' },
  { image: ART_IMAGES.gujaratLippan, caption: 'Kutch Lippan mirror lattice', slug: 'kutch-lippan-mirror-mandala' },
  { image: ART_IMAGES.bengalFolk, caption: 'West Bengal Patachitra lotuses', slug: 'bengal-lotus-peacock-patachitra' },
  { image: ART_IMAGES.warliFolk, caption: 'Warli rice-paste Tarpa dance', slug: 'tarpa-dance-warli' },
  { image: ART_IMAGES.pattachitraLotus, caption: 'Odisha lotus & swan patta border', slug: 'pattachitra-swans' },
];

export function HomePage() {
  const { categories, products, reviews, settings, navigate, showToast } = useStore();
  const [reviewIdx, setReviewIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 8);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 8);
  const activeReview = reviews[reviewIdx % reviews.length] || reviews[0];

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubscribing(true);
    try {
      const safeId = email.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 120);
      await setDoc(doc(db, 'newsletterSubscribers', safeId), {
        email,
        createdAt: serverTimestamp(),
      });
      setSubscribed(true);
      setNewsletterEmail('');
      showToast('Thank you for joining the Rangvirasat collector circle.', 'success');
    } catch {
      showToast('Could not save subscription right now. Please try again.', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* A. Hero Image Carousel */}
      <HeroCarousel />
      <div className="toran-pattern-band" aria-hidden="true" />

      {/* B. Introduction */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
        <div className="relative bg-[#F4F2EC]/75 traditional-frame rounded-sm px-6 sm:px-12 py-12">
          <TraditionalCornerFlourish position="tl" className="absolute top-2.5 left-2.5" />
          <TraditionalCornerFlourish position="tr" className="absolute top-2.5 right-2.5" />
          <TraditionalCornerFlourish position="bl" className="absolute bottom-2.5 left-2.5" />
          <TraditionalCornerFlourish position="br" className="absolute bottom-2.5 right-2.5" />
          <p className="text-xs tracking-[0.14em] text-[#0F2342] font-medium">
            {settings.brandName} · Fine Indian Craft Boutique
          </p>
          <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#142136] leading-tight">
            Where Tradition Meets Creativity
          </h2>
          <LotusDivider className="max-w-xs mx-auto my-6" />
          <p className="text-base sm:text-lg text-[#4B586E] leading-relaxed">
            Every artwork at {settings.brandName} carries the unhurried rhythm of the artisan’s hand—from
            the meditative symmetry of sacred Mandala geometry to the vibrant double-line storytelling
            of Bihar’s Mithila (Madhubani) heritage. Crafted on handmade cotton paper and treated
            cloth using archival and natural mineral pigments, our pieces bring cultural warmth into
            contemporary Indian homes.
          </p>
        </div>
      </section>

      {/* C. Explore Our Collections (4 premium image cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">Curated Categories</p>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-[#142136]">
              Explore Our Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F2342] hover:underline cursor-pointer self-start sm:self-auto"
          >
            View All Artworks <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.slice(0, 4).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                cat.slug === 'custom-artwork'
                  ? navigate({ page: 'custom-order' })
                  : navigate({ page: 'shop', category: cat.slug })
              }
              className="group text-left cursor-pointer transition-transform duration-200 hover:-translate-y-1"
            >
              <JharokhaFrame variant="arch">
                <div className="relative aspect-[4/5] bg-[#142136] overflow-hidden">
                  <ArtworkImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    fallbackTitle={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/92 via-[#0A1628]/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <h3 className="font-serif-display text-2xl font-semibold text-[#FAF9F5] leading-tight">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#FAF9F5]/82 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#F4A623]">
                      Explore <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </JharokhaFrame>
            </button>
          ))}
        </div>
      </section>

      {/* D. Featured Artworks (8 products) */}
      <section className="bg-[#F4F2EC]/65 border-y border-[#0F2342]/10 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.14em] text-[#0F2342] font-medium">
                Gallery Highlights
              </p>
              <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-[#142136]">
                Featured Artworks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F2342] hover:underline cursor-pointer self-start sm:self-auto"
            >
              Shop Full Collection <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* E. Discover India's Artistic Heritage */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">
            Regional Provenance
          </p>
          <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#142136]">
            Discover India’s Artistic Heritage
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4B586E] leading-relaxed">
            We honor authentic traditional craft lineages while thoughtfully marking contemporary
            pieces inspired by regional motifs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {HERITAGE_REGIONS.map((region) => (
            <article
              key={region.state}
              className="bg-[#F4F2EC] traditional-card-frame rounded-sm overflow-hidden flex flex-col transition-shadow hover:shadow-[0_14px_30px_-16px_rgba(15,35,66,0.32)]"
            >
              <div className="p-3.5 pb-1 bg-[#FAF9F5]">
                <JharokhaFrame variant="arch">
                  <div className="aspect-[4/3] bg-[#E6E2D8] overflow-hidden">
                    {region.imageUrl ? (
                      <ArtworkImage
                        src={region.imageUrl}
                        alt={`${region.state} – ${region.artForm}`}
                        fallbackTitle={region.artForm}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <RegionPatternTile color={region.motifColor} title={region.artForm} />
                    )}
                  </div>
                </JharokhaFrame>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs font-medium text-[#0F2342]">
                  {region.state} · {region.classification}
                </p>
                <h3 className="mt-1 font-serif-display text-2xl font-semibold text-[#142136]">
                  {region.artForm}
                </h3>
                <p className="mt-2 text-sm text-[#4B586E] leading-relaxed flex-1">
                  {region.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* F. Why Choose Us */}
      <div className="toran-pattern-band" aria-hidden="true" />
      <section className="bg-[#0F2342] text-[#FAF9F5] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs tracking-[0.16em] text-[#F4A623] font-medium">
              The {settings.brandName} Promise
            </p>
            <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#FAF9F5]">
              Crafted with Devotion, Delivered with Care
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {WHY_CHOOSE_ITEMS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <div className="w-11 h-11 rounded-sm bg-[#FAF9F5]/10 border border-[#F4A623]/35 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#F4A623]" />
                </div>
                <div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#FAF9F5]">
                    {title}
                  </h3>
                  <p className="mt-1 text-sm text-[#FAF9F5]/78 leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* G. Customer Testimonials Carousel */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
        <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">
          Collector Stories
        </p>
        <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#142136]">
          Loved Across Indian Homes
        </h2>

        {activeReview && (
          <div className="mt-8 bg-[#F4F2EC] traditional-frame rounded-sm px-6 sm:px-12 py-10 relative">
            <TraditionalCornerFlourish position="tl" className="absolute top-2.5 left-2.5" />
            <TraditionalCornerFlourish position="tr" className="absolute top-2.5 right-2.5" />
            <TraditionalCornerFlourish position="bl" className="absolute bottom-2.5 left-2.5" />
            <TraditionalCornerFlourish position="br" className="absolute bottom-2.5 right-2.5" />
            <div className="flex items-center justify-center gap-1 mb-5" aria-label={`${activeReview.rating} out of 5 stars`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < activeReview.rating ? 'fill-[#F4A623] text-[#F4A623]' : 'text-[#D8C7AE]'
                  }`}
                />
              ))}
            </div>

            <blockquote className="font-serif-display text-xl sm:text-2xl text-[#142136] leading-relaxed italic">
              “{activeReview.quote}”
            </blockquote>

            <div className="mt-6">
              <p className="text-sm font-semibold text-[#0F2342]">{activeReview.authorName}</p>
              <p className="text-xs text-[#4B586E] mt-0.5">
                {activeReview.city} · Collected: {activeReview.artworkTitle}
              </p>
            </div>

            <div className="mt-7 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setReviewIdx((i) => (i - 1 + reviews.length) % reviews.length)}
                aria-label="Previous testimonial"
                className="w-10 h-10 rounded-full border border-[#0F2342]/25 flex items-center justify-center text-[#0F2342] hover:bg-[#0F2342] hover:text-[#FAF9F5] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-[#4B586E] tabular-nums">
                {reviewIdx + 1} / {reviews.length}
              </span>
              <button
                type="button"
                onClick={() => setReviewIdx((i) => (i + 1) % reviews.length)}
                aria-label="Next testimonial"
                className="w-10 h-10 rounded-full border border-[#0F2342]/25 flex items-center justify-center text-[#0F2342] hover:bg-[#0F2342] hover:text-[#FAF9F5] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* H. Instagram Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#603A78] font-medium flex items-center gap-1.5">
              <Instagram className="w-3.5 h-3.5" /> {settings.instagramHandle}
            </p>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-[#142136]">
              From the Studio Journal
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'custom-order' })}
            className="text-sm font-medium text-[#0F2342] hover:underline cursor-pointer self-start sm:self-auto"
          >
            Request a Custom Commission
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {GALLERY_MOSAIC.map((tile, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => navigate({ page: 'product', slug: tile.slug })}
              className="group cursor-pointer text-left transition-transform duration-200 hover:-translate-y-0.5"
            >
              <JharokhaFrame variant="tile">
                <div className="relative aspect-square bg-[#E6E2D8] overflow-hidden">
                  <ArtworkImage
                    src={tile.image}
                    alt={tile.caption}
                    fallbackTitle={tile.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#142136]/0 group-hover:bg-[#142136]/55 transition-colors flex items-end p-2.5">
                    <span className="text-[11px] text-[#FAF9F5] opacity-0 group-hover:opacity-100 transition-opacity text-left leading-snug">
                      {tile.caption}
                    </span>
                  </div>
                </div>
              </JharokhaFrame>
            </button>
          ))}
        </div>
      </section>

      {/* I. Newsletter */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="relative bg-[#F4F2EC] traditional-frame rounded-sm px-6 sm:px-12 py-12 text-center">
          <TraditionalCornerFlourish position="tl" className="absolute top-2.5 left-2.5" />
          <TraditionalCornerFlourish position="tr" className="absolute top-2.5 right-2.5" />
          <TraditionalCornerFlourish position="bl" className="absolute bottom-2.5 left-2.5" />
          <TraditionalCornerFlourish position="br" className="absolute bottom-2.5 right-2.5" />
          <p className="text-xs tracking-[0.14em] text-[#0F2342] font-medium">
            Collector Circle
          </p>
          <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#142136]">
            Private Releases &amp; Seasonal Offers
          </h2>
          <p className="mt-2.5 text-sm text-[#4B586E] max-w-lg mx-auto">
            Receive early invitations to newly finished Mithila and Mandala paintings plus festive
            collector privileges.
          </p>

          {subscribed ? (
            <p className="mt-6 text-sm font-medium text-[#0E7C86]">
              You are subscribed. Welcome to the {settings.brandName} collector circle.
            </p>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="mt-6 max-w-md mx-auto flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 bg-[#FAF9F5] border border-[#0F2342]/25 rounded-sm text-sm text-[#142136] placeholder:text-[#4B586E] focus:outline-none focus:border-[#0F2342]"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="px-6 py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm hover:bg-[#081529] transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {subscribing ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
