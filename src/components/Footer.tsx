import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL } from './IndianMotifs';

export function Footer() {
  const { settings, navigate, paymentConfig } = useStore();

  return (
    <footer className="bg-[#142136] text-[#FAF9F5]/85 mt-20">
      <div className="toran-pattern-band" aria-hidden="true" />
      <div className="ethnic-border-top" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="inline-block bg-[#FAF9F5] px-3.5 py-2 rounded-sm shadow-sm cursor-pointer border border-[#D6A52A]/40"
              aria-label={`${settings.brandName} Home`}
            >
              <img
                src={BRAND_LOGO_URL}
                alt={`${settings.brandName} – Explore · Learn · Buy`}
                className="h-14 w-auto object-contain"
              />
            </button>
            <p className="text-sm leading-relaxed text-[#FAF9F5]/72 max-w-xs">
              {settings.tagline}. Handcrafted with archival inks, mineral pigments, and timeless reverence for India’s regional art lineages.
            </p>
            <div className="pt-1">
              <a
                href={buildWhatsAppUrl(
                  paymentConfig.whatsappNumber || settings.whatsappNumber,
                  `Namaste ${settings.brandName}! I would love to enquire about your handmade artworks.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#F4A623]/40 text-[#F4A623] text-xs font-medium rounded-sm hover:bg-[#F4A623] hover:text-[#142136] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Enquire on WhatsApp
              </a>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h3 className="font-serif-display text-lg font-semibold text-[#FAF9F5] mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF9F5]/72">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', category: 'mandala-art' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Mandala Art
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', category: 'mithila-paintings' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Mithila / Madhubani Paintings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', category: 'indian-folk-art' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Traditional Indian Folk Art
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'custom-order' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Customized Handmade Art
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Shop All Artworks
                </button>
              </li>
            </ul>
          </div>

          {/* Policies & Links */}
          <div>
            <h3 className="font-serif-display text-lg font-semibold text-[#FAF9F5] mb-4">
              Collector Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF9F5]/72">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'about' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  About the Artist &amp; Studio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'orders' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Track My Orders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'contact' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Shipping, Packaging &amp; Care
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'contact' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Authenticity &amp; Return Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'admin' })}
                  className="hover:text-[#F4A623] transition-colors cursor-pointer"
                >
                  Admin Studio Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif-display text-lg font-semibold text-[#FAF9F5] mb-4">
              Contact Studio
            </h3>
            <ul className="space-y-3 text-sm text-[#FAF9F5]/72">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F4A623] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F4A623] shrink-0" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F4A623] shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#F4A623]">
                  {settings.email}
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#FAF9F5]/55">
              Instagram: {settings.instagramHandle}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FAF9F5]/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF9F5]/55">
          <p>© {new Date().getFullYear()} {settings.brandName}. All handmade artwork rights reserved.</p>
          <p>Insured Pan-India Delivery · UPI, Cards &amp; Net Banking via Razorpay</p>
        </div>
      </div>
    </footer>
  );
}
