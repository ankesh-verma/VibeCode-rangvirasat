import { useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, Upload } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { buildWhatsAppUrl } from '../data/catalog';
import { db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import { useStore } from '../context/StoreContext';

export function CustomOrderPage() {
  const { user, signIn, settings, paymentConfig, navigate, showToast } = useStore();

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [artworkType, setArtworkType] = useState('Mithila / Madhubani Painting');
  const [preferredSize, setPreferredSize] = useState('18 × 24 inches');
  const [preferredColors, setPreferredColors] = useState('');
  const [budget, setBudget] = useState('₹5,000 – ₹10,000');
  const [description, setDescription] = useState('');
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Please select an image smaller than 5 MB.', 'error');
      return;
    }
    setReferenceFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in with Google to submit and track your commission.', 'info');
      await signIn();
      return;
    }
    if (description.trim().length < 10) {
      showToast('Please share at least a short description of your artwork idea.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      let referenceImageUrl = '';
      if (referenceFile) {
        try {
          const safeName = referenceFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          const storageRef = ref(storage, `customRequests/${user.uid}/${Date.now()}_${safeName}`);
          await uploadBytes(storageRef, referenceFile);
          referenceImageUrl = await getDownloadURL(storageRef);
        } catch {
          showToast('Reference image upload unavailable right now; submitting details without attachment.', 'info');
        }
      }

      const payload: Record<string, unknown> = {
        userId: user.uid,
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        artworkType,
        preferredSize,
        preferredColors: preferredColors.trim() || 'Artist Recommended Heritage Palette',
        budget,
        description: description.trim(),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (referenceImageUrl) payload.referenceImageUrl = referenceImageUrl;

      const docRef = await addDoc(collection(db, 'customRequests'), payload);
      setSubmittedRef(docRef.id.slice(0, 8).toUpperCase());
      showToast('Custom artwork request submitted!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'customRequests');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-10 space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[#0E7C86] mx-auto" />
          <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">
            Request #{submittedRef}
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#142136]">
            Commission Request Received
          </h1>
          <p className="text-sm text-[#4B586E] leading-relaxed">
            Our lead artist will review your requirements and reach out within 24–48 hours with a
            timeline, pigment recommendation, and quote.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={buildWhatsAppUrl(
                paymentConfig.whatsappNumber || settings.whatsappNumber,
                `Namaste ${settings.brandName}! I submitted custom commission request #${submittedRef} for a ${artworkType} (${preferredSize}).`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-[#0E7C86] text-white text-sm font-medium rounded-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => navigate({ page: 'orders' })}
              className="px-6 py-3 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm cursor-pointer"
            >
              Track Request Status
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs tracking-[0.14em] text-[#0F2342] font-medium">Bespoke Commissions</p>
        <h1 className="mt-1 font-serif-display text-4xl sm:text-5xl font-semibold text-[#142136]">
          Commission Custom Artwork
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#4B586E] leading-relaxed">
          Collaborate directly with {settings.brandName} artists to design a one-of-a-kind Mandala,
          wedding Kohbar, or Mithila wall centerpiece tailored to your home and colors.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-6 sm:p-10 space-y-6"
      >
        {!user && (
          <div className="bg-[#FAF9F5] border border-[#D6A52A]/50 p-4 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#142136]">
              Sign in with Google so you can securely upload a reference image and track quotes.
            </p>
            <button
              type="button"
              onClick={signIn}
              className="px-4 py-2 bg-[#142136] text-[#FAF9F5] text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap"
            >
              Sign in with Google
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Customer Name *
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
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Artwork Type *
            </label>
            <select
              value={artworkType}
              onChange={(e) => setArtworkType(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
            >
              <option>Mandala Art (Dotwork / Ink)</option>
              <option>Mithila / Madhubani Painting</option>
              <option>Traditional Kohbar Wedding Art</option>
              <option>Warli Folk Art</option>
              <option>Pattachitra Scroll Art</option>
              <option>Contemporary Heritage Fusion</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Preferred Size *
            </label>
            <select
              value={preferredSize}
              onChange={(e) => setPreferredSize(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
            >
              <option>12 × 16 inches</option>
              <option>18 × 24 inches</option>
              <option>22 × 30 inches</option>
              <option>24 × 36 inches</option>
              <option>30 × 40 inches (Statement)</option>
              <option>Custom Wall Dimensions</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Budget Range (INR) *
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
            >
              <option>₹3,000 – ₹5,000</option>
              <option>₹5,000 – ₹10,000</option>
              <option>₹10,000 – ₹20,000</option>
              <option>₹20,000 – ₹40,000</option>
              <option>₹40,000+ (Collector Piece)</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Preferred Color Palette
            </label>
            <input
              type="text"
              placeholder="e.g., Royal maroon, antique gold, peacock teal, ivory"
              value={preferredColors}
              onChange={(e) => setPreferredColors(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Description of Requirements *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Tell us about the occasion, motifs (peacocks, lotuses, Radha-Krishna, sacred geometry), wall space, or inscriptions you wish to include..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#0F2342]/20 rounded-sm text-sm focus:outline-none focus:border-[#0F2342]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#142136] mb-1.5">
              Reference Image (Optional, max 5 MB)
            </label>
            <label className="flex items-center justify-center gap-3 px-4 py-6 border border-dashed border-[#0F2342]/35 bg-[#FAF9F5] rounded-sm cursor-pointer hover:border-[#0F2342] transition-colors">
              <Upload className="w-5 h-5 text-[#0F2342]" />
              <span className="text-xs sm:text-sm text-[#4B586E]">
                {referenceFile ? referenceFile.name : 'Click to upload inspiration photo or wall image'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-semibold rounded-sm hover:bg-[#081529] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? 'Submitting Request...' : 'Submit Request'}
        </button>
      </form>
    </div>
  );
}
