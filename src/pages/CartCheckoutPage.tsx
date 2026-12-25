import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { buildWhatsAppUrl, formatINR, INDIAN_STATES } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import type { CouponRecord } from '../types';
import { ArtworkImage } from '../components/IndianMotifs';

interface RazorpayHandlerPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CartCheckoutPage({ mode }: { mode: 'cart' | 'checkout' }) {
  const {
    cart,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    settings,
    navigate,
    user,
    signIn,
    paymentConfig,
    showToast,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pinCode, setPinCode] = useState('');
  const [paymentChoice, setPaymentChoice] = useState<'razorpay' | 'whatsapp_assisted'>(
    paymentConfig.razorpayConfigured ? 'razorpay' : 'whatsapp_assisted',
  );

  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    total: number;
    paymentMethod: 'razorpay' | 'whatsapp_assisted';
    paymentVerified: boolean;
    paymentId?: string;
  } | null>(null);

  const shippingFee =
    cart.length === 0 || cartSubtotal >= settings.freeShippingThreshold
      ? 0
      : settings.flatShippingFee;

  const discount = appliedCoupon
    ? cartSubtotal >= appliedCoupon.minOrderAmount
      ? Math.min(
          Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100),
          appliedCoupon.maxDiscount,
        )
      : 0
    : 0;

  const grandTotal = Math.max(0, cartSubtotal + shippingFee - discount);

  const handleApplyCoupon = async (e: FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (code.length < 3) {
      setCouponMsg({ text: 'Please enter a valid coupon code.', ok: false });
      return;
    }
    setApplyingCoupon(true);
    setCouponMsg(null);
    try {
      const snap = await getDoc(doc(db, 'coupons', code));
      if (!snap.exists()) {
        setAppliedCoupon(null);
        setCouponMsg({ text: 'Coupon code not found.', ok: false });
        return;
      }
      const coupon = { id: snap.id, ...(snap.data() as Omit<CouponRecord, 'id'>) };
      if (!coupon.active) {
        setAppliedCoupon(null);
        setCouponMsg({ text: 'This coupon is no longer active.', ok: false });
        return;
      }
      if (cartSubtotal < coupon.minOrderAmount) {
        setAppliedCoupon(null);
        setCouponMsg({
          text: `Minimum order of ${formatINR(coupon.minOrderAmount)} required for ${coupon.code}.`,
          ok: false,
        });
        return;
      }
      setAppliedCoupon(coupon);
      setCouponMsg({
        text: `${coupon.code} applied (${coupon.discountPercent}% off up to ${formatINR(coupon.maxDiscount)}).`,
        ok: true,
      });
    } catch {
      setCouponMsg({ text: 'Unable to validate coupon right now.', ok: false });
    } finally {
      setApplyingCoupon(false);
    }
  };

  const persistOrder = async (
    method: 'razorpay' | 'whatsapp_assisted',
    razorpayOrderId?: string,
    razorpayPaymentId?: string,
  ): Promise<string> => {
    if (!user) throw new Error('Please sign in first.');
    const orderNumber = `RV-${Date.now().toString().slice(-6)}`;
    const orderRef = doc(collection(db, 'orders'));
    const batch = writeBatch(db);
    const now = serverTimestamp();

    const orderPayload: Record<string, unknown> = {
      orderNumber,
      userId: user.uid,
      customerName: customerName.trim() || user.displayName || 'Collector',
      customerEmail: (customerEmail.trim() || user.email || '').toLowerCase(),
      customerPhone: customerPhone.trim(),
      addressLine: addressLine.trim(),
      city: city.trim(),
      state: stateName,
      pinCode: pinCode.trim(),
      subtotal: cartSubtotal,
      shippingFee,
      discount,
      total: grandTotal,
      itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      paymentMethod: method,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    if (appliedCoupon) orderPayload.couponCode = appliedCoupon.code;
    if (razorpayOrderId) orderPayload.razorpayOrderId = razorpayOrderId;
    if (razorpayPaymentId) orderPayload.razorpayPaymentId = razorpayPaymentId;

    batch.set(orderRef, orderPayload);

    for (const item of cart) {
      const itemRef = doc(collection(db, 'orders', orderRef.id, 'items'));
      batch.set(itemRef, {
        productId: item.product.id,
        title: item.product.title,
        categoryName: item.product.categoryName,
        imageUrl: item.product.images[0] || '',
        price: item.product.price,
        quantity: item.quantity,
      });
    }

    try {
      await batch.commit();
      return orderNumber;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderRef.id}`);
    }
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast('Please sign in with Google to place and track your order.', 'info');
      await signIn();
      return;
    }

    if (!/^[0-9]{6}$/.test(pinCode.trim())) {
      showToast('Please enter a valid 6-digit Indian PIN code.', 'error');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 10) {
      showToast('Please enter a valid 10-digit Indian mobile number.', 'error');
      return;
    }
    if (addressLine.trim().length < 5) {
      showToast('Please enter your complete street address.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (paymentChoice === 'razorpay') {
        const orderRes = await fetch('/api/payments/razorpay/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amountInInr: grandTotal,
            receipt: `rv_${Date.now().toString().slice(-8)}`,
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
          }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok || !orderData.configured) {
          showToast(
            orderData.error ||
              'Razorpay is not configured on the server yet. Choose WhatsApp-Assisted Order instead.',
            'error',
          );
          return;
        }

        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          showToast('Unable to load Razorpay Checkout. Please check your connection.', 'error');
          return;
        }

        await new Promise<void>((resolve) => {
          const rzp = new window.Razorpay!({
            key: orderData.keyId,
            amount: orderData.amount,
            currency: orderData.currency,
            name: settings.brandName,
            description: 'Handmade Indian Artwork Order',
            order_id: orderData.orderId,
            prefill: {
              name: customerName.trim(),
              email: customerEmail.trim(),
              contact: customerPhone.trim(),
            },
            theme: { color: '#0F2342' },
            modal: {
              ondismiss: () => resolve(),
            },
            handler: async (resp: RazorpayHandlerPayload) => {
              try {
                const verifyRes = await fetch('/api/payments/razorpay/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(resp),
                });
                const verifyData = await verifyRes.json();
                if (!verifyRes.ok || !verifyData.verified) {
                  showToast('Payment signature could not be verified.', 'error');
                  resolve();
                  return;
                }
                const orderNumber = await persistOrder(
                  'razorpay',
                  resp.razorpay_order_id,
                  resp.razorpay_payment_id,
                );
                clearCart();
                setConfirmedOrder({
                  orderNumber,
                  total: grandTotal,
                  paymentMethod: 'razorpay',
                  paymentVerified: true,
                  paymentId: resp.razorpay_payment_id,
                });
                showToast('Payment verified and order confirmed.', 'success');
              } catch {
                showToast('Could not finalize verified order record.', 'error');
              } finally {
                resolve();
              }
            },
          });
          rzp.open();
        });
      } else {
        const orderNumber = await persistOrder('whatsapp_assisted');
        clearCart();
        setConfirmedOrder({
          orderNumber,
          total: grandTotal,
          paymentMethod: 'whatsapp_assisted',
          paymentVerified: false,
        });
        showToast(`Order ${orderNumber} placed — payment pending confirmation.`, 'success');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waText = `Namaste ${settings.brandName}! I just placed order ${confirmedOrder.orderNumber} for ${formatINR(confirmedOrder.total)}. Please share payment & dispatch details.`;
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-8 sm:p-12">
          <CheckCircle2 className="w-12 h-12 text-[#0E7C86] mx-auto mb-4" />
          <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">
            Order #{confirmedOrder.orderNumber}
          </p>
          <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#142136]">
            {confirmedOrder.paymentVerified
              ? 'Payment Verified & Order Placed'
              : 'Order Reserved — Payment Pending'}
          </h1>
          <p className="mt-3 text-sm text-[#4B586E] leading-relaxed">
            {confirmedOrder.paymentVerified
              ? `Your Razorpay payment (${confirmedOrder.paymentId}) was verified server-side. Our studio will pack and confirm dispatch shortly.`
              : `Your artwork order total is ${formatINR(confirmedOrder.total)}. Please complete payment confirmation with our studio team on WhatsApp or once Razorpay credentials are configured.`}
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            {!confirmedOrder.paymentVerified && (
              <a
                href={buildWhatsAppUrl(
                  paymentConfig.whatsappNumber || settings.whatsappNumber,
                  waText,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-[#0E7C86] text-white text-sm font-medium rounded-sm hover:bg-[#06686b] flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> Confirm via WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate({ page: 'orders' })}
              className="px-6 py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm cursor-pointer"
            >
              View My Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif-display text-4xl font-semibold text-[#142136]">
          Your Collection Cart is Empty
        </h1>
        <p className="mt-3 text-sm text-[#4B586E]">
          Discover handmade Mandala Art and Mithila paintings crafted across India.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-6 px-6 py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm cursor-pointer"
        >
          Explore Artworks
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">
          {mode === 'cart' ? 'Review Selection' : 'Secure Indian Checkout'}
        </p>
        <h1 className="mt-1 font-serif-display text-4xl sm:text-5xl font-semibold text-[#142136]">
          {mode === 'cart' ? 'Shopping Cart' : 'Checkout & Delivery'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Cart items or Delivery form */}
        <div className="lg:col-span-7 space-y-6">
          {mode === 'cart' ? (
            <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm divide-y divide-[#0F2342]/12">
              {cart.map(({ product, quantity }) => (
                <div key={product.id} className="p-4 sm:p-6 flex gap-4 sm:gap-6">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-sm overflow-hidden bg-[#E6E2D8] shrink-0">
                    <ArtworkImage src={product.images[0]} alt={product.title} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#0E7C86]">{product.categoryName}</p>
                    <h2 className="font-serif-display text-xl font-semibold text-[#142136]">
                      {product.title}
                    </h2>
                    <p className="text-xs text-[#4B586E] mt-0.5">{product.dimensions}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#0F2342]/25 rounded-sm bg-[#FAF9F5]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#E6E2D8] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#E6E2D8] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-base font-semibold tabular-nums">
                          {formatINR(product.price * quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.title}`}
                          className="text-[#4B586E] hover:text-[#0F2342] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-6 sm:p-8 space-y-6"
            >
              {!user && (
                <div className="bg-[#FAF9F5] border border-[#D6A52A]/50 p-4 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#142136]">
                      Sign in to save &amp; track your order
                    </p>
                    <p className="text-xs text-[#4B586E]">
                      Your delivery details stay private to your account.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={signIn}
                    className="px-4 py-2 bg-[#142136] text-[#FAF9F5] text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap"
                  >
                    Sign in with Google
                  </button>
                </div>
              )}

              <div>
                <h2 className="font-serif-display text-2xl font-semibold text-[#142136] mb-4">
                  Customer &amp; Delivery Details (India)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#142136] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#142136] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#142136] mb-1">
                      Mobile Number (+91) *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="98765 43210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#142136] mb-1">
                      Street Address / House / Apartment *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="House No., Street, Landmark"
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#142136] mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#142136] mb-1">State *</label>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#142136] mb-1">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      pattern="[0-9]{6}"
                      placeholder="400001"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm tabular-nums focus:outline-none focus:border-[#0F2342]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#0F2342]/12 space-y-3">
                <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
                  Payment Option
                </h2>

                <label className="flex items-start gap-3 p-4 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentChoice === 'razorpay'}
                    onChange={() => setPaymentChoice('razorpay')}
                    className="mt-1 accent-[#0F2342]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-medium text-sm text-[#142136]">
                      <CreditCard className="w-4 h-4 text-[#0F2342]" />
                      Razorpay (UPI, Cards, Net Banking, Wallets)
                    </div>
                    <p className="text-xs text-[#4B586E] mt-1">
                      {paymentConfig.razorpayConfigured
                        ? 'Gateway live — payments are verified server-side using HMAC-SHA256.'
                        : 'Requires RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET configured in server secrets. Never simulates payment success.'}
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentChoice === 'whatsapp_assisted'}
                    onChange={() => setPaymentChoice('whatsapp_assisted')}
                    className="mt-1 accent-[#0F2342]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-medium text-sm text-[#142136]">
                      <MessageCircle className="w-4 h-4 text-[#0E7C86]" />
                      Reserve Order &amp; Pay via Studio Confirmation (WhatsApp / Bank Transfer)
                    </div>
                    <p className="text-xs text-[#4B586E] mt-1">
                      Saves your order in Pending status so our gallery team can confirm framing and share a payment link.
                    </p>
                  </div>
                </label>
              </div>
            </form>
          )}
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-6 space-y-5 lg:sticky lg:top-28">
          <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
            Order Summary
          </h2>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label className="text-xs font-medium text-[#4B586E] flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Discount Coupon
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter code (e.g. VIRASAT10)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-xs uppercase focus:outline-none focus:border-[#0F2342]"
              />
              <button
                type="submit"
                disabled={applyingCoupon}
                className="px-4 py-2 bg-[#142136] text-[#FAF9F5] text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap"
              >
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className={`text-xs ${couponMsg.ok ? 'text-[#0E7C86]' : 'text-[#0F2342]'}`}>
                {couponMsg.text}
              </p>
            )}
          </form>

          <dl className="space-y-2.5 text-sm border-t border-[#0F2342]/12 pt-4">
            <div className="flex justify-between text-[#4B586E]">
              <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="tabular-nums text-[#142136] font-medium">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#4B586E]">
              <span>Insured Shipping</span>
              <span className="tabular-nums text-[#142136] font-medium">
                {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#0E7C86]">
                <span>Coupon Discount ({appliedCoupon?.code})</span>
                <span className="tabular-nums font-medium">−{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-semibold text-[#142136] pt-3 border-t border-[#0F2342]/12">
              <span>Total (INR)</span>
              <span className="tabular-nums">{formatINR(grandTotal)}</span>
            </div>
          </dl>

          {mode === 'cart' ? (
            <button
              type="button"
              onClick={() => navigate({ page: 'checkout' })}
              className="w-full py-3.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm hover:bg-[#081529] transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          ) : (
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm hover:bg-[#081529] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Processing...'
                : paymentChoice === 'razorpay'
                ? `Pay ${formatINR(grandTotal)} with Razorpay`
                : `Place Order (${formatINR(grandTotal)})`}
            </button>
          )}

          <p className="text-[11px] text-[#4B586E] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0E7C86]" />
            Safe packaging &amp; server-verified payment security
          </p>
        </aside>
      </div>
    </div>
  );
}
