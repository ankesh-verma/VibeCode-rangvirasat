import { Mail, MapPin, MessageCircle, Phone, ShieldCheck, Truck } from 'lucide-react';
import { ART_IMAGES, buildWhatsAppUrl } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ArtworkImage, JharokhaFrame, LotusDivider } from '../components/IndianMotifs';

export function AboutPage() {
  const { settings, navigate } = useStore();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs tracking-[0.14em] text-[#0E7C86] font-medium">
          About the Artist &amp; Atelier
        </p>
        <h1 className="mt-2 font-serif-display text-4xl sm:text-5xl font-semibold text-[#142136]">
          Preserving India’s Living Brushwork
        </h1>
        <LotusDivider className="max-w-xs mx-auto my-6" />
        <p className="text-base text-[#4B586E] leading-relaxed">
          {settings.brandName} brings together traditional Mithila painters from Bihar, geometric
          Mandala artists, and regional folk artisans to create archival handmade works worthy of
          modern Indian interiors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        <JharokhaFrame variant="arch" className="flex flex-col">
          <div className="aspect-[4/3] md:h-full bg-[#E6E2D8] overflow-hidden">
            <ArtworkImage
              src={ART_IMAGES.mithilaPeacock}
              alt="Handmade Mithila painting process at Rangvirasat"
              className="w-full h-full object-cover"
            />
          </div>
        </JharokhaFrame>
        <div className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-8 flex flex-col justify-center space-y-4">
          <h2 className="font-serif-display text-3xl font-semibold text-[#142136]">
            Slow Art, Authentic Materials
          </h2>
          <p className="text-sm sm:text-base text-[#4B586E] leading-relaxed">
            Each painting begins on 300 GSM handmade cotton rag paper or chalk-treated khadi cloth.
            Traditional pieces use bamboo nibs, double black ink outlines, and mineral-inspired
            earthy tones, while our contemporary Mandala series explores raised metallic dotwork on
            gallery canvas.
          </p>
          <p className="text-sm sm:text-base text-[#4B586E] leading-relaxed">
            We transparently distinguish traditional lineage artworks from contemporary regional
            inspirations so collectors always know the provenance of what hangs on their walls.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="px-5 py-2.5 bg-[#0F2342] text-[#FAF9F5] text-sm font-medium rounded-sm cursor-pointer"
            >
              Explore Gallery
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'custom-order' })}
              className="px-5 py-2.5 border border-[#0F2342] text-[#0F2342] text-sm font-medium rounded-sm cursor-pointer"
            >
              Commission a Piece
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings, paymentConfig } = useStore();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs tracking-[0.14em] text-[#0F2342] font-medium">Get in Touch</p>
        <h1 className="mt-2 font-serif-display text-4xl sm:text-5xl font-semibold text-[#142136]">
          Contact {settings.brandName}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#4B586E]">
          Reach out for framing guidance, bulk wedding/corporate gifting, pan-India delivery
          queries, or bespoke commissions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-8 space-y-5">
          <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
            Studio Details
          </h2>
          <ul className="space-y-4 text-sm text-[#142136]">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#0F2342] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-[#0F2342] shrink-0" />
              <span>{settings.phone}</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#0F2342] shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-[#0F2342]">
                {settings.email}
              </a>
            </li>
          </ul>
          <a
            href={buildWhatsAppUrl(
              paymentConfig.whatsappNumber || settings.whatsappNumber,
              `Namaste ${settings.brandName}! I have a question regarding an artwork or custom commission.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E7C86] text-white text-sm font-medium rounded-sm hover:bg-[#06686b] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Message Studio on WhatsApp
          </a>
        </div>

        <div className="bg-[#F4F2EC] border border-[#0F2342]/15 rounded-sm p-8 space-y-5">
          <h2 className="font-serif-display text-2xl font-semibold text-[#142136]">
            Shipping &amp; Collector Policies
          </h2>
          <div className="space-y-4 text-sm text-[#4B586E] leading-relaxed">
            <p className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#0E7C86] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#142136]">Pan-India Insured Dispatch:</strong> Ready
                artworks ship within 3–5 business days in moisture-sealed rigid packaging. Free
                shipping applies above ₹{settings.freeShippingThreshold.toLocaleString('en-IN')}.
              </span>
            </p>
            <p className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#0E7C86] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#142136]">Authenticity &amp; Damage Support:</strong>{' '}
                Every painting includes a signed certificate. In the rare event of transit damage,
                share an unboxing video within 48 hours for replacement or refund.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
