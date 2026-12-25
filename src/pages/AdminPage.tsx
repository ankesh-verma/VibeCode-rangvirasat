import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Database,
  Edit3,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { ART_IMAGES, formatINR } from '../data/catalog';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import type {
  AuthenticityType,
  CustomRequestRecord,
  CustomRequestStatus,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  Product,
  StoreSettings,
} from '../types';
import { ArtworkImage } from '../components/IndianMotifs';

type AdminTab = 'overview' | 'products' | 'orders' | 'requests' | 'categories' | 'settings';

const CHART_COLORS = ['#0F2342', '#0E7C86', '#F4A623', '#603A78', '#D6A52A'];

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    signIn,
    products,
    categories,
    settings,
    catalogSource,
    seedInitialCatalog,
    refreshCatalog,
    paymentConfig,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [requests, setRequests] = useState<CustomRequestRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  // Product editor state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodTitle, setProdTitle] = useState('');
  const [prodCatId, setProdCatId] = useState(categories[0]?.id || 'cat-mandala');
  const [prodPrice, setProdPrice] = useState('5500');
  const [prodComparePrice, setProdComparePrice] = useState('');
  const [prodDimensions, setProdDimensions] = useState('18 × 24 inches');
  const [prodMedium, setProdMedium] = useState('Acrylic & Archival Pigment Ink');
  const [prodMaterial, setProdMaterial] = useState('300 GSM Handmade Cotton Paper');
  const [prodOrigin, setProdOrigin] = useState('Bihar / Rajasthan, India');
  const [prodAuthenticity, setProdAuthenticity] = useState<AuthenticityType>('Traditional Handmade');
  const [prodStock, setProdStock] = useState('3');
  const [prodFeatured, setProdFeatured] = useState(true);
  const [prodDescription, setProdDescription] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([ART_IMAGES.mandalaRoyal]);
  const [prodUploading, setProdUploading] = useState(false);
  const [savingProd, setSavingProd] = useState(false);

  // Category editor state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImage, setCatImage] = useState<string>(ART_IMAGES.mandalaRoyal);

  // Settings editor state
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const loadAdminRecords = async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [ordSnap, reqSnap] = await Promise.all([
        getDocs(queryLimit('orders', 100)),
        getDocs(queryLimit('customRequests', 100)),
      ]);
      setOrders(
        ordSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) })),
      );
      setRequests(
        reqSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CustomRequestRecord, 'id'>),
        })),
      );
    } catch (error) {
      console.warn('Could not load admin orders/requests:', error);
    } finally {
      setLoadingAdminData(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminRecords();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, isAdmin]);

  // Analytics
  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const pendingOrders = orders.filter(
      (o) => o.orderStatus === 'pending' || o.orderStatus === 'confirmed',
    ).length;
    const completedOrders = orders.filter((o) => o.orderStatus === 'delivered').length;
    const bestseller = [...products].sort((a, b) => b.popularity - a.popularity)[0];
    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      pendingOrders,
      completedOrders,
      totalRevenue,
      bestsellerTitle: bestseller?.title || '—',
    };
  }, [orders, products]);

  const categoryChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categoryName, (counts.get(p.categoryName) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [products]);

  const revenueByStateData = useMemo(() => {
    if (orders.length === 0) {
      return categories.slice(0, 4).map((c) => ({
        label: c.name.split(' ')[0],
        value: products
          .filter((p) => p.categoryId === c.id)
          .reduce((s, p) => s + p.price, 0),
      }));
    }
    const totals = new Map<string, number>();
    for (const o of orders) {
      totals.set(o.state, (totals.get(o.state) || 0) + o.total);
    }
    return Array.from(totals.entries())
      .map(([label, value]) => ({ label, value }))
      .slice(0, 6);
  }, [orders, categories, products]);

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdTitle('');
    setProdCatId(categories[0]?.id || 'cat-mandala');
    setProdPrice('5500');
    setProdComparePrice('');
    setProdDimensions('18 × 24 inches');
    setProdMedium('Acrylic & Archival Pigment Ink');
    setProdMaterial('300 GSM Handmade Cotton Paper');
    setProdOrigin('Bihar / Rajasthan, India');
    setProdAuthenticity('Traditional Handmade');
    setProdStock('3');
    setProdFeatured(true);
    setProdDescription('');
    setProdImages([ART_IMAGES.mandalaRoyal]);
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdTitle(p.title);
    setProdCatId(p.categoryId);
    setProdPrice(String(p.price));
    setProdComparePrice(p.compareAtPrice ? String(p.compareAtPrice) : '');
    setProdDimensions(p.dimensions);
    setProdMedium(p.medium);
    setProdMaterial(p.material);
    setProdOrigin(p.origin);
    setProdAuthenticity(p.authenticity);
    setProdStock(String(p.stock));
    setProdFeatured(p.featured);
    setProdDescription(p.description);
    setProdImages(p.images.length > 0 ? p.images : [ART_IMAGES.mandalaRoyal]);
    setTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUploadProductImages = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !user) return;
    setProdUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, 4)) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storageRef = ref(storage, `products/${Date.now()}_${safeName}`);
        await uploadBytes(storageRef, file);
        uploaded.push(await getDownloadURL(storageRef));
      }
      setProdImages((prev) => [...uploaded, ...prev].slice(0, 6));
      showToast(`Uploaded ${uploaded.length} image(s) to cloud storage.`, 'success');
    } catch {
      showToast('Cloud upload unavailable. You can paste HTTPS image URLs or pick a preset below.', 'info');
    } finally {
      setProdUploading(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (prodDescription.trim().length < 10) {
      showToast('Please enter a detailed description (10+ characters).', 'error');
      return;
    }
    const cat = categories.find((c) => c.id === prodCatId) || categories[0];
    const id = editingProductId || `prod-${slugify(prodTitle) || Date.now()}`;
    const existingProd = products.find((p) => p.id === editingProductId);
    const now = serverTimestamp();

    const payload: Record<string, unknown> = {
      title: prodTitle.trim(),
      slug: slugify(prodTitle) || id,
      categoryId: cat.id,
      categoryName: cat.name,
      price: Math.max(100, Number(prodPrice) || 0),
      description: prodDescription.trim(),
      dimensions: prodDimensions.trim(),
      medium: prodMedium.trim(),
      material: prodMaterial.trim(),
      origin: prodOrigin.trim(),
      authenticity: prodAuthenticity,
      images: prodImages.filter(Boolean).slice(0, 6),
      stock: Math.max(0, Number(prodStock) || 0),
      featured: prodFeatured,
      popularity: existingProd?.popularity || 90,
      framingIncluded: existingProd?.framingIncluded || false,
      createdAt: editingProductId && existingProd?.createdAt ? existingProd.createdAt : now,
      updatedAt: now,
    };
    const cmp = Number(prodComparePrice);
    if (cmp > 0) payload.compareAtPrice = cmp;
    if (existingProd?.artistName) payload.artistName = existingProd.artistName;

    setSavingProd(true);
    try {
      await setDoc(doc(db, 'products', id), payload);
      await refreshCatalog();
      resetProductForm();
      showToast(editingProductId ? 'Artwork updated.' : 'New artwork published.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
    } finally {
      setSavingProd(false);
    }
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      await refreshCatalog();
      showToast(`Deleted "${title}".`, 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    const id = `cat-${slugify(catName) || Date.now()}`;
    try {
      await setDoc(doc(db, 'categories', id), {
        name: catName.trim(),
        slug: slugify(catName) || id,
        description: catDesc.trim(),
        imageUrl: catImage.trim() || ART_IMAGES.mandalaRoyal,
        order: categories.length + 1,
        updatedAt: serverTimestamp(),
      });
      setCatName('');
      setCatDesc('');
      await refreshCatalog();
      showToast('Category saved.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `categories/${id}`);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus: PaymentStatus,
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus,
        paymentStatus,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, orderStatus, paymentStatus } : o)),
      );
      showToast('Order status updated.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleUpdateRequest = async (
    requestId: string,
    status: CustomRequestStatus,
    adminNote: string,
  ) => {
    try {
      await updateDoc(doc(db, 'customRequests', requestId), {
        status,
        adminNote,
        updatedAt: serverTimestamp(),
      });
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status, adminNote } : r)),
      );
      showToast('Commission request updated.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `customRequests/${requestId}`);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'storeSettings', 'brand'), {
        brandName: draftSettings.brandName.trim(),
        tagline: draftSettings.tagline.trim(),
        announcement: draftSettings.announcement.trim(),
        email: draftSettings.email.trim(),
        phone: draftSettings.phone.trim(),
        whatsappNumber: draftSettings.whatsappNumber.replace(/\D/g, ''),
        address: draftSettings.address.trim(),
        instagramHandle: draftSettings.instagramHandle.trim(),
        freeShippingThreshold: Number(draftSettings.freeShippingThreshold) || 4999,
        flatShippingFee: Number(draftSettings.flatShippingFee) || 249,
        updatedAt: serverTimestamp(),
      });
      await refreshCatalog();
      showToast('Brand & shipping settings saved.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'storeSettings/brand');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center text-sm text-[#4B586E]">
        Checking administrator authentication...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-[#F4F2EC] border border-[#0F2342]/20 rounded-sm p-10 space-y-4">
          <ShieldCheck className="w-10 h-10 text-[#0F2342] mx-auto" />
          <h1 className="font-serif-display text-3xl font-semibold text-[#142136]">
            Admin Studio Sign In
          </h1>
          <p className="text-sm text-[#4B586E]">
            Sign in with your verified Google administrator account ({ADMIN_EMAIL}) to manage
            artworks, orders, custom commissions, and brand settings.
          </p>
          <button
            type="button"
            onClick={signIn}
            className="mt-2 px-6 py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm hover:bg-[#081529] cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-[#F4F2EC] border border-[#0F2342]/20 rounded-sm p-10 space-y-3">
          <h1 className="font-serif-display text-3xl font-semibold text-[#142136]">
            Restricted Gallery Studio
          </h1>
          <p className="text-sm text-[#4B586E]">
            Signed in as <strong>{user.email}</strong>. This account does not have administrator
            permissions. Only authorized studio emails can access management controls.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#0F2342]/15 pb-6">
        <div>
          <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">
            {settings.brandName} · Admin Dashboard
          </p>
          <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#142136]">
            Gallery Studio Management
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {catalogSource === 'default' && (
            <button
              type="button"
              onClick={seedInitialCatalog}
              className="px-4 py-2 bg-[#0E7C86] text-white text-xs font-medium rounded-sm hover:bg-[#06686b] flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              Seed Initial Catalog to Firestore
            </button>
          )}
          <button
            type="button"
            onClick={loadAdminRecords}
            className="px-4 py-2 border border-[#0F2342]/30 text-[#0F2342] text-xs font-medium rounded-sm hover:bg-[#F4F2EC] cursor-pointer"
          >
            {loadingAdminData ? 'Refreshing...' : 'Refresh Orders'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            ['overview', 'Overview'],
            ['products', 'Artworks'],
            ['orders', `Orders (${orders.length})`],
            ['requests', `Custom Requests (${requests.length})`],
            ['categories', 'Categories'],
            ['settings', 'Brand & Shipping'],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === key
                ? 'bg-[#0F2342] text-[#FAF9F5]'
                : 'bg-[#F4F2EC] text-[#142136] border border-[#0F2342]/15 hover:bg-[#E6E2D8]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              ['Total Products', String(stats.totalProducts)],
              ['Total Orders', String(stats.totalOrders)],
              ['Pending Orders', String(stats.pendingOrders)],
              ['Completed Orders', String(stats.completedOrders)],
              ['Total Revenue', formatINR(stats.totalRevenue)],
              ['Bestseller', stats.bestsellerTitle],
            ].map(([label, val]) => (
              <div
                key={label}
                className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-4"
              >
                <p className="text-[11px] text-[#4B586E]">{label}</p>
                <p className="mt-1.5 text-lg font-semibold text-[#142136] tabular-nums truncate">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-6">
              <h2 className="font-serif-display text-2xl font-semibold text-[#142136] mb-4">
                {orders.length > 0 ? 'Revenue by State (INR)' : 'Catalog Value by Category (INR)'}
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueByStateData}>
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#4B586E' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#4B586E' }} />
                    <Tooltip formatter={(val) => formatINR(Number(val))} />
                    <Bar dataKey="value" fill="#0F2342" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-6">
              <h2 className="font-serif-display text-2xl font-semibold text-[#142136] mb-4">
                Artworks by Category
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={82}
                      label
                    >
                      {categoryChartData.map((entry, idx) => (
                        <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-6 text-sm text-[#4B586E] space-y-1.5">
            <h3 className="font-serif-display text-xl font-semibold text-[#142136]">
              External Integration Status
            </h3>
            <p>
              Firestore Database &amp; Google Auth: <strong className="text-[#0E7C86]">Connected</strong> (source: {catalogSource})
            </p>
            <p>
              Razorpay Payment Gateway:{' '}
              <strong className={paymentConfig.razorpayConfigured ? 'text-[#0E7C86]' : 'text-[#0F2342]'}>
                {paymentConfig.razorpayConfigured
                  ? 'Configured & Active'
                  : 'Pending RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in server environment secrets'}
              </strong>
            </p>
            <p>
              WhatsApp Enquiry Routing: <strong className="text-[#0E7C86]">Active</strong> (+{paymentConfig.whatsappNumber})
            </p>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveProduct}
            className="lg:col-span-5 bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
                {editingProductId ? 'Edit Artwork' : 'Add New Artwork'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs text-[#0F2342] underline cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="space-y-3">
              <input
                type="text"
                required
                placeholder="Artwork Title"
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
              <select
                value={prodCatId}
                onChange={(e) => setProdCatId(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min={100}
                  placeholder="Price (INR)"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm tabular-nums"
                />
                <input
                  type="number"
                  placeholder="MRP / Compare (optional)"
                  value={prodComparePrice}
                  onChange={(e) => setProdComparePrice(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm tabular-nums"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Dimensions"
                  value={prodDimensions}
                  onChange={(e) => setProdDimensions(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
                />
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Stock"
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm tabular-nums"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Medium"
                value={prodMedium}
                onChange={(e) => setProdMedium(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
              <input
                type="text"
                required
                placeholder="Material / Paper"
                value={prodMaterial}
                onChange={(e) => setProdMaterial(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Origin"
                  value={prodOrigin}
                  onChange={(e) => setProdOrigin(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
                />
                <select
                  value={prodAuthenticity}
                  onChange={(e) => setProdAuthenticity(e.target.value as AuthenticityType)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
                >
                  <option value="Traditional Handmade">Traditional Handmade</option>
                  <option value="Contemporary Inspired">Contemporary Inspired</option>
                </select>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Artwork description..."
                value={prodDescription}
                onChange={(e) => setProdDescription(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
              <label className="flex items-center gap-2 text-xs text-[#142136]">
                <input
                  type="checkbox"
                  checked={prodFeatured}
                  onChange={(e) => setProdFeatured(e.target.checked)}
                  className="accent-[#0F2342]"
                />
                Feature on Homepage
              </label>

              <div className="space-y-2 pt-2 border-t border-[#0F2342]/12">
                <label className="flex items-center gap-2 text-xs font-medium text-[#0F2342] cursor-pointer">
                  <Upload className="w-4 h-4" />
                  {prodUploading ? 'Uploading...' : 'Upload Artwork Images (Firebase Storage)'}
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleUploadProductImages}
                    className="sr-only"
                  />
                </label>
                <input
                  type="text"
                  placeholder="Primary Image URL"
                  value={prodImages[0] || ''}
                  onChange={(e) => setProdImages([e.target.value, ...prodImages.slice(1)])}
                  className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProd}
              className="w-full py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm hover:bg-[#081529] cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {savingProd ? 'Saving...' : editingProductId ? 'Save Changes' : 'Publish Artwork'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-4 flex items-center gap-4"
              >
                <div className="w-16 h-16 rounded-sm overflow-hidden bg-[#E6E2D8] shrink-0">
                  <ArtworkImage src={p.images[0]} alt={p.title} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif-display text-lg font-semibold text-[#142136] truncate">
                    {p.title}
                  </h3>
                  <p className="text-xs text-[#4B586E] tabular-nums">
                    {p.categoryName} · {formatINR(p.price)} · Stock: {p.stock}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditProduct(p)}
                    aria-label={`Edit ${p.title}`}
                    className="p-2 text-[#0E7C86] hover:bg-[#0E7C86]/10 rounded-sm cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id, p.title)}
                    aria-label={`Delete ${p.title}`}
                    className="p-2 text-[#0F2342] hover:bg-[#0F2342]/10 rounded-sm cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-12 text-center text-sm text-[#4B586E]">
              No customer orders received yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
              >
                <div className="lg:col-span-6 space-y-1">
                  <p className="text-xs font-semibold text-[#0F2342]">{ord.orderNumber}</p>
                  <p className="text-sm font-medium text-[#142136]">
                    {ord.customerName} · {ord.customerPhone} · {ord.customerEmail}
                  </p>
                  <p className="text-xs text-[#4B586E]">
                    {ord.addressLine}, {ord.city}, {ord.state} — {ord.pinCode}
                  </p>
                  {ord.razorpayPaymentId && (
                    <p className="text-[11px] text-[#0E7C86]">
                      Razorpay Payment: {ord.razorpayPaymentId}
                    </p>
                  )}
                </div>
                <div className="lg:col-span-2 text-base font-semibold tabular-nums">
                  {formatINR(ord.total)}
                </div>
                <div className="lg:col-span-4 flex flex-wrap gap-2">
                  <select
                    value={ord.orderStatus}
                    onChange={(e) =>
                      handleUpdateOrder(
                        ord.id,
                        e.target.value as OrderStatus,
                        ord.paymentStatus,
                      )
                    }
                    className="px-2.5 py-1.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-xs"
                  >
                    <option value="pending">Order: Pending</option>
                    <option value="confirmed">Order: Confirmed</option>
                    <option value="packed">Order: Packed</option>
                    <option value="shipped">Order: Shipped</option>
                    <option value="delivered">Order: Delivered</option>
                    <option value="cancelled">Order: Cancelled</option>
                  </select>
                  <select
                    value={ord.paymentStatus}
                    onChange={(e) =>
                      handleUpdateOrder(
                        ord.id,
                        ord.orderStatus,
                        e.target.value as PaymentStatus,
                      )
                    }
                    className="px-2.5 py-1.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-xs"
                  >
                    <option value="pending">Payment: Pending</option>
                    <option value="paid">Payment: Paid</option>
                    <option value="failed">Payment: Failed</option>
                    <option value="refunded">Payment: Refunded</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Custom Requests Tab */}
      {tab === 'requests' && (
        <div className="space-y-4">
          {requests.length === 0 ? (
            <div className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-12 text-center text-sm text-[#4B586E]">
              No custom commission requests yet.
            </div>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#0E7C86]">
                      {req.artworkType} · {req.preferredSize} · {req.budget}
                    </p>
                    <h3 className="font-serif-display text-xl font-semibold text-[#142136]">
                      {req.customerName} ({req.phone})
                    </h3>
                    <p className="text-xs text-[#4B586E]">{req.email}</p>
                  </div>
                  <select
                    value={req.status}
                    onChange={(e) =>
                      handleUpdateRequest(
                        req.id,
                        e.target.value as CustomRequestStatus,
                        req.adminNote || '',
                      )
                    }
                    className="px-3 py-1.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-xs"
                  >
                    <option value="new">New</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="quoted">Quoted</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="declined">Declined</option>
                  </select>
                </div>
                <p className="text-sm text-[#142136]">{req.description}</p>
                <p className="text-xs text-[#4B586E]">Colors: {req.preferredColors}</p>
                {req.referenceImageUrl && (
                  <a
                    href={req.referenceImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#0E7C86] underline inline-block"
                  >
                    View customer reference image
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <form
            onSubmit={handleSaveCategory}
            className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-6 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
              Add Category
            </h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Short description..."
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={catImage}
              onChange={(e) => setCatImage(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-xs"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm cursor-pointer"
            >
              Save Category
            </button>
          </form>

          <div className="space-y-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="bg-[#F4F2EC] border border-[#0F2342]/12 rounded-sm p-4 flex items-center gap-4"
              >
                <div className="w-14 h-14 rounded-sm overflow-hidden bg-[#E6E2D8] shrink-0">
                  <ArtworkImage src={c.imageUrl} alt={c.name} />
                </div>
                <div>
                  <h3 className="font-serif-display text-lg font-semibold text-[#142136]">
                    {c.name}
                  </h3>
                  <p className="text-xs text-[#4B586E] line-clamp-1">{c.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Brand Settings Tab */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-2xl bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
            Editable Brand &amp; Store Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#142136] mb-1">Brand Name</label>
              <input
                type="text"
                required
                value={draftSettings.brandName}
                onChange={(e) => setDraftSettings({ ...draftSettings, brandName: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#142136] mb-1">Tagline</label>
              <input
                type="text"
                required
                value={draftSettings.tagline}
                onChange={(e) => setDraftSettings({ ...draftSettings, tagline: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#142136] mb-1">
                Top Announcement Banner
              </label>
              <input
                type="text"
                value={draftSettings.announcement}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, announcement: e.target.value })
                }
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#142136] mb-1">Contact Email</label>
              <input
                type="email"
                required
                value={draftSettings.email}
                onChange={(e) => setDraftSettings({ ...draftSettings, email: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#142136] mb-1">
                WhatsApp Number (digits only)
              </label>
              <input
                type="text"
                required
                value={draftSettings.whatsappNumber}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })
                }
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#142136] mb-1">
                Free Shipping Above (₹)
              </label>
              <input
                type="number"
                value={draftSettings.freeShippingThreshold}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    freeShippingThreshold: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#142136] mb-1">
                Flat Shipping Fee (₹)
              </label>
              <input
                type="number"
                value={draftSettings.flatShippingFee}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    flatShippingFee: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#142136] mb-1">Studio Address</label>
              <input
                type="text"
                value={draftSettings.address}
                onChange={(e) => setDraftSettings({ ...draftSettings, address: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm cursor-pointer"
          >
            Save Store Settings
          </button>
        </form>
      )}
    </div>
  );
}

// Helper for bounded Firestore admin list queries
function queryLimit(colName: string, count: number) {
  return query(collection(db, colName), limit(count));
}
