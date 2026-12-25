import { useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { formatINR } from '../data/catalog';
import { db } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import type { CustomRequestRecord, OrderRecord } from '../types';
import { ProductCard } from '../components/ProductCard';

export function OrdersPage() {
  const { user, authReady, signIn, navigate } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [requests, setRequests] = useState<CustomRequestRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([
      getDocs(
        query(collection(db, 'orders'), where('userId', '==', user.uid), limit(50)),
      ),
      getDocs(
        query(collection(db, 'customRequests'), where('userId', '==', user.uid), limit(50)),
      ),
    ])
      .then(([ordSnap, reqSnap]) => {
        if (cancelled) return;
        setOrders(
          ordSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) })),
        );
        setRequests(
          reqSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CustomRequestRecord, 'id'>),
          })),
        );
      })
      .catch((err) => {
        console.warn('Could not load user orders:', err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif-display text-4xl font-semibold text-[#142136]">My Orders</h1>
        <p className="mt-3 text-sm text-[#4B586E]">
          Sign in with Google to view your artwork orders and custom commission updates.
        </p>
        <button
          type="button"
          onClick={signIn}
          className="mt-6 px-6 py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <div>
        <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">Account History</p>
        <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#142136]">
          My Orders &amp; Commissions
        </h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#4B586E]">Loading your orders...</p>
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
              Artwork Orders ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-8 text-center">
                <p className="text-sm text-[#4B586E]">You haven’t placed any orders yet.</p>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop' })}
                  className="mt-4 px-5 py-2 bg-[#0F2342] text-[#FAF9F5] text-xs font-medium rounded-sm cursor-pointer"
                >
                  Explore Gallery
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-[#0E7C86] font-medium">
                        {ord.orderNumber} · Order {ord.orderStatus} · Payment {ord.paymentStatus}
                      </p>
                      <p className="text-sm font-medium text-[#142136] mt-1">
                        {ord.itemCount} {ord.itemCount === 1 ? 'artwork' : 'artworks'} shipping to{' '}
                        {ord.city}, {ord.state} ({ord.pinCode})
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-[#142136] tabular-nums">
                      {formatINR(ord.total)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
              Custom Artwork Requests ({requests.length})
            </h2>
            {requests.length === 0 ? (
              <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-8 text-center">
                <p className="text-sm text-[#4B586E]">No custom commissions submitted yet.</p>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'custom-order' })}
                  className="mt-4 px-5 py-2 border border-[#0F2342] text-[#0F2342] text-xs font-medium rounded-sm cursor-pointer"
                >
                  Request Custom Art
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-5 space-y-1.5"
                  >
                    <p className="text-xs text-[#0F2342] font-medium">
                      Status: {req.status.replace('_', ' ')} · Budget: {req.budget}
                    </p>
                    <h3 className="font-serif-display text-xl font-semibold text-[#142136]">
                      {req.artworkType} ({req.preferredSize})
                    </h3>
                    <p className="text-sm text-[#4B586E]">{req.description}</p>
                    {req.adminNote && (
                      <p className="text-xs text-[#0E7C86] pt-1">
                        Studio Note: {req.adminNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export function WishlistPage() {
  const { products, wishlistIds, navigate } = useStore();
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-xs tracking-[0.14em] text-[#0F2342] font-medium">Saved Collection</p>
        <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#142136]">
          Your Wishlist ({saved.length})
        </h1>
      </div>

      {saved.length === 0 ? (
        <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm py-16 px-6 text-center">
          <p className="font-serif-display text-2xl text-[#142136]">No saved artworks yet</p>
          <p className="mt-2 text-sm text-[#4B586E]">
            Tap the heart icon on any painting to save it for later comparison.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="mt-5 px-6 py-2.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm cursor-pointer"
          >
            Browse Artworks
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
