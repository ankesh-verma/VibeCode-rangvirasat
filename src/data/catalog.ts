import type {
  Category,
  HeroSlide,
  Product,
  ReviewRecord,
  StoreSettings,
} from '../types';

export const ART_IMAGES = {
  mandalaRoyal: '/src/assets/images/hero_mandala_royal_1798215334946.jpg',
  mithilaPeacock: '/src/assets/images/hero_mithila_peacock_1798215335156.jpg',
  mithilaKohbar: '/src/assets/images/hero_mithila_kohbar_1798215335954.jpg',
  mandalaPeacock: '/src/assets/images/hero_mandala_peacock_1798215337532.jpg',
  warliFolk: '/src/assets/images/art_warli_folk_1798215336961.jpg',
  pattachitraLotus: '/src/assets/images/art_pattachitra_lotus_1798215337152.jpg',
  gujaratLippan: '/src/assets/images/art_gujarat_lippan_1798217148637.jpg',
  bengalFolk: '/src/assets/images/art_bengal_folk_1798217149917.jpg',
} as const;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'Rangvirasat',
  tagline: 'Handmade Mandala Art, Mithila Paintings & Indian Folk Heritage',
  announcement: 'Complimentary insured shipping across India on orders above ₹4,999',
  email: 'hello@rangvirasat.in',
  phone: '+91 98765 43210',
  whatsappNumber: '919876543210',
  address: 'Studio 14, Heritage Craft Lane, Darbhanga & Jaipur, India',
  instagramHandle: '@rangvirasat.art',
  freeShippingThreshold: 4999,
  flatShippingFee: 249,
};

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    title: 'Sacred Lotus Mandala',
    subtitle: 'Hand-Painted Gold & Royal Maroon',
    description:
      'Meditative concentric geometry painted with fine dotwork and metallic pigments on textured cotton rag paper.',
    imageUrl: ART_IMAGES.mandalaRoyal,
    targetSlug: 'sacred-lotus-mandala',
    categorySlug: 'mandala-art',
    accentLabel: 'Mandala Art',
  },
  {
    id: 'slide-2',
    title: 'Mayur Kadamba in Mithila',
    subtitle: 'Authentic Kachni Linework from Bihar',
    description:
      'Twin dancing peacocks beneath the blooming kadamba tree over a sacred lotus pond, rendered with double ink outlines.',
    imageUrl: ART_IMAGES.mithilaPeacock,
    targetSlug: 'mayur-kadamba-mithila',
    categorySlug: 'mithila-paintings',
    accentLabel: 'Mithila Painting',
  },
  {
    id: 'slide-3',
    title: 'Celestial Kohbar Blessings',
    subtitle: 'Traditional Bridal Heritage Art',
    description:
      'Symmetrical lotus mandala, twin fish, and bamboo groves symbolizing prosperity, harmony, and enduring grace.',
    imageUrl: ART_IMAGES.mithilaKohbar,
    targetSlug: 'celestial-kohbar-blessings',
    categorySlug: 'mithila-paintings',
    accentLabel: 'Mithila Heritage',
  },
  {
    id: 'slide-4',
    title: 'Nocturne Peacock Mandala',
    subtitle: 'Contemporary Gallery Statement Piece',
    description:
      'Raised dot-mandala work in luminous peacock teal, royal purple, and antique mustard gold on deep obsidian canvas.',
    imageUrl: ART_IMAGES.mandalaPeacock,
    targetSlug: 'nocturne-peacock-mandala',
    categorySlug: 'mandala-art',
    accentLabel: 'Contemporary Mandala',
  },
];

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-mandala',
    name: 'Mandala Art',
    slug: 'mandala-art',
    description: 'Intricate hand-inked geometric mandalas and raised dotwork crafted for calm, radiant interiors.',
    imageUrl: ART_IMAGES.mandalaRoyal,
    order: 1,
  },
  {
    id: 'cat-mithila',
    name: 'Mithila / Madhubani Paintings',
    slug: 'mithila-paintings',
    description: 'Heritage Kachni and Bharni paintings celebrating nature, mythology, and Bihar folklore.',
    imageUrl: ART_IMAGES.mithilaPeacock,
    order: 2,
  },
  {
    id: 'cat-folk',
    name: 'Traditional Indian Folk Art',
    slug: 'indian-folk-art',
    description: 'Curated Warli, Pattachitra, and regional masterworks honoring India’s living craft lineages.',
    imageUrl: ART_IMAGES.pattachitraLotus,
    order: 3,
  },
  {
    id: 'cat-custom',
    name: 'Customized Handmade Art',
    slug: 'custom-artwork',
    description: 'Commission bespoke sizes, Vastu-inspired palettes, wedding Kohbars, and heirloom housewarming gifts.',
    imageUrl: ART_IMAGES.mithilaKohbar,
    order: 4,
  },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-sacred-lotus-mandala',
    title: 'Sacred Lotus Mandala',
    slug: 'sacred-lotus-mandala',
    categoryId: 'cat-mandala',
    categoryName: 'Mandala Art',
    price: 6800,
    compareAtPrice: 8200,
    description:
      'A collector-grade hand-painted Mandala on deckle-edged handmade cotton rag paper. Layered royal maroon petals cradle luminous antique gold, saffron, and peacock teal dotwork that anchors meditation corners, living rooms, and boutique foyers. Signed by the artist with a certificate of authenticity.',
    dimensions: '18 × 24 inches (Unframed)',
    medium: 'Acrylic, Archival Pigment Ink & Gold Foil Accent',
    material: '300 GSM Handmade Cotton Rag Paper',
    origin: 'Jaipur Studio, Rajasthan',
    authenticity: 'Contemporary Inspired',
    artistName: 'Rangvirasat Collective',
    images: [ART_IMAGES.mandalaRoyal, ART_IMAGES.mandalaPeacock],
    stock: 4,
    featured: true,
    popularity: 98,
    framingIncluded: false,
  },
  {
    id: 'prod-mayur-kadamba-mithila',
    title: 'Mayur Kadamba in Mithila',
    slug: 'mayur-kadamba-mithila',
    categoryId: 'cat-mithila',
    categoryName: 'Mithila / Madhubani Paintings',
    price: 8900,
    compareAtPrice: 10500,
    description:
      'An heirloom Mithila (Madhubani) composition depicting two courting peacocks beneath a sacred kadamba tree overlooking a teeming lotus pond. Executed with traditional double black outlines and delicate Kachni cross-hatching over 45 studio hours using natural mineral pigments.',
    dimensions: '22 × 30 inches (With Floral Border)',
    medium: 'Natural Mineral Pigments & Bamboo Nib Ink',
    material: 'Handcrafted Acid-Free Mithila Paper',
    origin: 'Madhubani & Darbhanga, Bihar',
    authenticity: 'Traditional Handmade',
    artistName: 'Sunita Devi & Studio',
    images: [ART_IMAGES.mithilaPeacock, ART_IMAGES.mithilaKohbar],
    stock: 2,
    featured: true,
    popularity: 96,
    framingIncluded: false,
  },
  {
    id: 'prod-celestial-kohbar',
    title: 'Celestial Kohbar Blessings',
    slug: 'celestial-kohbar-blessings',
    categoryId: 'cat-mithila',
    categoryName: 'Mithila / Madhubani Paintings',
    price: 11500,
    compareAtPrice: 13800,
    description:
      'Traditionally painted for auspicious beginnings and wedding chambers, this Kohbar artwork weaves the blooming central lotus, twin fish, radiant sun, bamboo stalks, and songbirds into a tapestry of harmony and abundance. Richly toned in saffron, royal purple, crimson, and peacock teal.',
    dimensions: '24 × 36 inches (Gallery Sheet)',
    medium: 'Vegetable & Mineral Dyes with Archival Ink',
    material: 'Treated Handmade Khadi Paper',
    origin: 'Ranti Village Lineage, Bihar',
    authenticity: 'Traditional Handmade',
    artistName: 'Kiran Jha',
    images: [ART_IMAGES.mithilaKohbar, ART_IMAGES.mithilaPeacock],
    stock: 3,
    featured: true,
    popularity: 94,
    framingIncluded: false,
  },
  {
    id: 'prod-nocturne-peacock-mandala',
    title: 'Nocturne Peacock Mandala',
    slug: 'nocturne-peacock-mandala',
    categoryId: 'cat-mandala',
    categoryName: 'Mandala Art',
    price: 9400,
    compareAtPrice: 11200,
    description:
      'A bold modern focal piece contrasting deep matte obsidian canvas with luminous raised dotwork in peacock teal, royal purple, and burnished mustard gold. Gallery-wrapped edges allow effortless hanging straight out of the crate.',
    dimensions: '24 × 24 inches (Stretched Canvas)',
    medium: 'Heavy-Body Acrylic & Raised Metallic Dotwork',
    material: 'Museum-Grade Primed Cotton Canvas',
    origin: 'Bengaluru & Jaipur Atelier',
    authenticity: 'Contemporary Inspired',
    artistName: 'Rangvirasat Collective',
    images: [ART_IMAGES.mandalaPeacock, ART_IMAGES.mandalaRoyal],
    stock: 5,
    featured: true,
    popularity: 92,
    framingIncluded: true,
  },
  {
    id: 'prod-tarpa-dance-warli',
    title: 'Tarpa Circle Harvest Warli',
    slug: 'tarpa-dance-warli',
    categoryId: 'cat-folk',
    categoryName: 'Traditional Indian Folk Art',
    price: 5400,
    compareAtPrice: 6500,
    description:
      'Inspired by the communal harvest celebrations of Maharashtra’s Sahyadri hills, rhythmic white rice-paste figures spiral around the Tarpa horn player beneath ancient banyan trees. Set against a warm earthy maroon and ochre mud-washed ground.',
    dimensions: '16 × 22 inches (Unframed)',
    medium: 'Traditional White Rice Paste & Natural Earth Pigment',
    material: 'Hand-Prepared Textured Cotton Canvas',
    origin: 'Dahanu / Palghar, Maharashtra',
    authenticity: 'Traditional Handmade',
    artistName: 'Warli Artisan Guild',
    images: [ART_IMAGES.warliFolk, ART_IMAGES.pattachitraLotus],
    stock: 6,
    featured: true,
    popularity: 88,
    framingIncluded: false,
  },
  {
    id: 'prod-pattachitra-swans',
    title: 'Golden Lotus & Swans Pattachitra',
    slug: 'pattachitra-swans',
    categoryId: 'cat-folk',
    categoryName: 'Traditional Indian Folk Art',
    price: 12900,
    compareAtPrice: 15200,
    description:
      'A classic Odisha Pattachitra cloth scroll depicting serene white hamsas (swans) gliding amid blooming golden lotuses and ornate paisley creepers. Framed by an extraordinarily fine double floral border painted with natural stone colors and a traditional lacquer finish.',
    dimensions: '20 × 28 inches (Treated Cloth)',
    medium: 'Natural Stone Pigments & Tamarind Gum Binder',
    material: 'Chalk-Coated Tussar Cotton Cloth (Patta)',
    origin: 'Raghurajpur, Odisha',
    authenticity: 'Traditional Handmade',
    artistName: 'Chitrakar Studio',
    images: [ART_IMAGES.pattachitraLotus, ART_IMAGES.warliFolk],
    stock: 2,
    featured: true,
    popularity: 91,
    framingIncluded: false,
  },
  {
    id: 'prod-saffron-sunburst-mandala',
    title: 'Kutch Lippan Mirror Mandala',
    slug: 'kutch-lippan-mirror-mandala',
    categoryId: 'cat-folk',
    categoryName: 'Traditional Indian Folk Art',
    price: 6200,
    compareAtPrice: 7400,
    description:
      'Handcrafted mud-and-mirror relief artwork rooted in the desert craft traditions of Kutch, Gujarat. Raised ivory clay lattice surrounds a radiant central mandala studded with shimmering round glass abhla mirrors over royal maroon and teal borders.',
    dimensions: '18 × 24 inches (Board Mount)',
    medium: 'Natural Clay Paste, Abhla Glass Mirrors & Acrylic',
    material: 'Hand-Prepared MDF & Cotton Backing',
    origin: 'Bhuj / Kutch, Gujarat',
    authenticity: 'Traditional Handmade',
    artistName: 'Kutch Artisan Guild',
    images: [ART_IMAGES.gujaratLippan, ART_IMAGES.mandalaRoyal],
    stock: 4,
    featured: true,
    popularity: 93,
    framingIncluded: true,
  },
  {
    id: 'prod-bespoke-heirloom-commission',
    title: 'Bengal Lotus & Peacock Patachitra',
    slug: 'bengal-lotus-peacock-patachitra',
    categoryId: 'cat-folk',
    categoryName: 'Traditional Indian Folk Art',
    price: 7800,
    compareAtPrice: 9200,
    description:
      'Inspired by West Bengal’s ceremonial Alpana motifs and narrative Patachitra scroll art, this vibrant composition weaves blooming pink-maroon lotuses, twin fish, and graceful birds inside an ornate double floral scroll border.',
    dimensions: '20 × 28 inches (Unframed)',
    medium: 'Natural Mineral Dyes & Fine Brushwork',
    material: 'Aged Handmade Cotton Rag Paper',
    origin: 'Santiniketan / Pingla Lineage, West Bengal',
    authenticity: 'Traditional Handmade',
    artistName: 'Bengal Scroll Collective',
    images: [ART_IMAGES.bengalFolk, ART_IMAGES.mithilaKohbar],
    stock: 3,
    featured: true,
    popularity: 95,
    framingIncluded: false,
  },
];

export const DEFAULT_REVIEWS: ReviewRecord[] = [
  {
    id: 'rev-1',
    authorName: 'Meera Kulkarni',
    city: 'Pune, Maharashtra',
    rating: 5,
    quote:
      'The Sacred Lotus Mandala arrived triple-wrapped in rigid museum tubing. Seeing the gold shimmer and razor-sharp dotwork in natural morning light completely transformed our living room.',
    artworkTitle: 'Sacred Lotus Mandala',
    verified: true,
  },
  {
    id: 'rev-2',
    authorName: 'Rohan & Aditi Verma',
    city: 'New Delhi',
    rating: 5,
    quote:
      'We commissioned a Mithila Kohbar for our wedding home. The double-line Kachni hatching feels genuinely heirloom, and our guests ask about the Bihar artists every time they visit.',
    artworkTitle: 'Celestial Kohbar Blessings',
    verified: true,
  },
  {
    id: 'rev-3',
    authorName: 'Ananya Chatterjee',
    city: 'Kolkata, West Bengal',
    rating: 5,
    quote:
      'Rare to find an Indian art boutique that respects traditional lineages while offering modern checkout, clear provenance, and careful pan-India delivery. The Pattachitra borders are breathtaking.',
    artworkTitle: 'Golden Lotus & Swans Pattachitra',
    verified: true,
  },
  {
    id: 'rev-4',
    authorName: 'Karthik Nair',
    city: 'Bengaluru, Karnataka',
    rating: 5,
    quote:
      'Ordered the Nocturne Peacock Mandala for my studio wall. The teal and purple depth against matte black canvas looks even richer in person than in the gallery photographs.',
    artworkTitle: 'Nocturne Peacock Mandala',
    verified: true,
  },
];

export interface HeritageRegion {
  state: string;
  artForm: string;
  classification: 'Traditional Lineage' | 'Folk Heritage' | 'Regional Inspiration';
  description: string;
  motifColor: string;
  imageUrl?: string;
}

export const HERITAGE_REGIONS: HeritageRegion[] = [
  {
    state: 'Bihar',
    artForm: 'Madhubani (Mithila) Art',
    classification: 'Traditional Lineage',
    description:
      'Born on mud walls and courtyards of the Mithila region, distinguished by double black outlines, natural dyes, and Kachni & Bharni storytelling.',
    motifColor: '#0F2342',
    imageUrl: ART_IMAGES.mithilaPeacock,
  },
  {
    state: 'Rajasthan',
    artForm: 'Traditional Folk & Miniature Motifs',
    classification: 'Regional Inspiration',
    description:
      'Regal maroons, burnished gold leaf, and architectural jharokha symmetries that inform our contemporary Rajasthani-inspired mandala palette.',
    motifColor: '#D6A52A',
    imageUrl: ART_IMAGES.mandalaRoyal,
  },
  {
    state: 'Maharashtra',
    artForm: 'Warli Tribal Art',
    classification: 'Traditional Lineage',
    description:
      'Minimalist white rice-paste triangles and circles capturing communal harvest dances, forests, and village rhythms against earthy ochre.',
    motifColor: '#8B3A2B',
    imageUrl: ART_IMAGES.warliFolk,
  },
  {
    state: 'Odisha',
    artForm: 'Pattachitra Scroll Art',
    classification: 'Traditional Lineage',
    description:
      'Classical cloth-based paintings from Raghurajpur prized for crisp line control, lotus ponds, mythological narratives, and elaborate borders.',
    motifColor: '#0E7C86',
    imageUrl: ART_IMAGES.pattachitraLotus,
  },
  {
    state: 'Gujarat',
    artForm: 'Lippan Kaam & Geometric Folk Art',
    classification: 'Folk Heritage',
    description:
      'Intricate Kutch clay-and-mirror relief patterns combining white raised lattice work, shimmering abhla mirrors, and festive saffron borders.',
    motifColor: '#F4A623',
    imageUrl: ART_IMAGES.gujaratLippan,
  },
  {
    state: 'West Bengal',
    artForm: 'Bengal Patachitra & Alpana Folk Art',
    classification: 'Folk Heritage',
    description:
      'Graceful curving lotus lines, folk narrative scrolls, twin fish, and ceremonial ivory Alpana symmetry rooted in poetic warmth.',
    motifColor: '#603A78',
    imageUrl: ART_IMAGES.bengalFolk,
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/\D/g, '') || '919876543210';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function sanitizeImageUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed;
  return ART_IMAGES.mandalaRoyal;
}
