export type AuthenticityType = 'Traditional Handmade' | 'Contemporary Inspired';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type CustomRequestStatus =
  | 'new'
  | 'reviewing'
  | 'quoted'
  | 'in_progress'
  | 'completed'
  | 'declined';

export interface StoreSettings {
  brandName: string;
  tagline: string;
  announcement: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  instagramHandle: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  order: number;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  dimensions: string;
  medium: string;
  material: string;
  origin: string;
  authenticity: AuthenticityType;
  artistName?: string;
  images: string[];
  stock: number;
  featured: boolean;
  popularity: number;
  framingIncluded?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  subtotal: number;
  shippingFee: number;
  discount: number;
  couponCode?: string;
  total: number;
  itemCount: number;
  paymentMethod: 'razorpay' | 'whatsapp_assisted';
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  orderStatus: OrderStatus;
  createdAt?: { seconds?: number; toDate?: () => Date } | string;
  updatedAt?: unknown;
}

export interface OrderItemRecord {
  id: string;
  productId: string;
  title: string;
  categoryName?: string;
  imageUrl?: string;
  price: number;
  quantity: number;
}

export interface CustomRequestRecord {
  id: string;
  userId: string;
  customerName: string;
  phone: string;
  email: string;
  artworkType: string;
  preferredSize: string;
  preferredColors: string;
  budget: string;
  description: string;
  referenceImageUrl?: string;
  status: CustomRequestStatus;
  adminNote?: string;
  createdAt?: { seconds?: number; toDate?: () => Date } | string;
  updatedAt?: unknown;
}

export interface CouponRecord {
  id: string;
  code: string;
  discountPercent: number;
  maxDiscount: number;
  minOrderAmount: number;
  active: boolean;
}

export interface ReviewRecord {
  id: string;
  authorName: string;
  city: string;
  rating: number;
  quote: string;
  artworkTitle: string;
  verified: boolean;
  createdAt?: unknown;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  targetSlug: string;
  categorySlug: string;
  accentLabel: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: string; search?: string }
  | { page: 'product'; slug: string }
  | { page: 'custom-order' }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'orders' }
  | { page: 'wishlist' }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'admin' };
