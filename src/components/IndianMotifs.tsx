import { useState } from 'react';
import { sanitizeImageUrl } from '../data/catalog';

export const BRAND_LOGO_URL = '/assets/aistudio/Rangvirasat_Indian_Heritage_Logo_25a6e8b2.png';

export function BrandMandalaMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" stroke="#D6A52A" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="22" stroke="#0F2342" strokeWidth="1.2" strokeDasharray="2 3" />
      <path
        d="M32 6C36 16 38 22 32 32C26 22 28 16 32 6Z"
        fill="#0F2342"
        fillOpacity="0.9"
      />
      <path
        d="M32 58C28 48 26 42 32 32C38 42 36 48 32 58Z"
        fill="#0F2342"
        fillOpacity="0.9"
      />
      <path
        d="M6 32C16 28 22 26 32 32C22 38 16 36 6 32Z"
        fill="#0E7C86"
        fillOpacity="0.88"
      />
      <path
        d="M58 32C48 36 42 38 32 32C42 26 48 28 58 32Z"
        fill="#0E7C86"
        fillOpacity="0.88"
      />
      <path
        d="M13.6 13.6C22 17 26.5 21.5 32 32C21.5 26.5 17 22 13.6 13.6Z"
        fill="#F4A623"
        fillOpacity="0.9"
      />
      <path
        d="M50.4 50.4C42 47 37.5 42.5 32 32C42.5 37.5 47 42 50.4 50.4Z"
        fill="#F4A623"
        fillOpacity="0.9"
      />
      <path
        d="M50.4 13.6C47 22 42.5 26.5 32 32C37.5 21.5 42 17 50.4 13.6Z"
        fill="#603A78"
        fillOpacity="0.88"
      />
      <path
        d="M13.6 50.4C17 42 21.5 37.5 32 32C26.5 42.5 22 47 13.6 50.4Z"
        fill="#603A78"
        fillOpacity="0.88"
      />
      <circle cx="32" cy="32" r="6" fill="#FAF9F5" stroke="#0F2342" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="2.8" fill="#D6A52A" />
    </svg>
  );
}

export function LotusDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`ethnic-diamond-rule ${className}`} aria-hidden="true">
      <svg viewBox="0 0 96 28" className="w-20 h-6 shrink-0" fill="none">
        <path d="M48 2C52.5 10 55 16 48 25C41 16 43.5 10 48 2Z" fill="#0F2342" />
        <path d="M32 9C39 12 43 17 48 25C38 21 33 16 32 9Z" fill="#D6A52A" />
        <path d="M64 9C57 12 53 17 48 25C58 21 63 16 64 9Z" fill="#D6A52A" />
        <path d="M20 14C26 15.5 31 19 35 23C27 22 22 19 20 14Z" fill="#0E7C86" fillOpacity="0.85" />
        <path d="M76 14C70 15.5 65 19 61 23C69 22 74 19 76 14Z" fill="#0E7C86" fillOpacity="0.85" />
        <circle cx="9" cy="15" r="2.2" fill="#F4A623" />
        <circle cx="87" cy="15" r="2.2" fill="#F4A623" />
      </svg>
    </div>
  );
}

export function TraditionalCornerFlourish({
  position = 'tl',
  className = '',
}: {
  position?: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}) {
  const rotate =
    position === 'tr'
      ? 'rotate(90)'
      : position === 'br'
      ? 'rotate(180)'
      : position === 'bl'
      ? 'rotate(270)'
      : undefined;

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`w-6 h-6 pointer-events-none ${className}`}
      style={rotate ? { transform: rotate } : undefined}
    >
      <path d="M2 34V10C2 5.58 5.58 2 10 2H34" stroke="#D6A52A" strokeWidth="1.5" />
      <path d="M7 28V12C7 9.24 9.24 7 12 7H28" stroke="#0F2342" strokeWidth="1" strokeOpacity="0.65" />
      <circle cx="11" cy="11" r="2" fill="#0F2342" />
      <circle cx="2" cy="2" r="1.5" fill="#F4A623" />
    </svg>
  );
}

interface ArtworkImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fallbackTitle?: string;
}

export function ArtworkImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  fallbackTitle,
}: ArtworkImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeImageUrl(src);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F4F2EC] via-[#E6E2D8] to-[#E9D1B0] p-6 text-center">
        <BrandMandalaMark className="w-12 h-12 mb-3 opacity-80" />
        {fallbackTitle && (
          <p className="font-serif-display text-lg text-[#0F2342]">{fallbackTitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function RegionPatternTile({
  color,
  title,
}: {
  color: string;
  title: string;
}) {
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${color}22, #F4F2EC 75%)`,
      }}
    >
      <svg viewBox="0 0 180 180" className="w-32 h-32 opacity-85" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="76" stroke={color} strokeWidth="1.2" strokeDasharray="4 4" />
        <circle cx="90" cy="90" r="56" stroke={color} strokeWidth="1.5" />
        <circle cx="90" cy="90" r="34" stroke="#0F2342" strokeWidth="1" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={deg}
            d="M90 14 L98 46 L90 56 L82 46 Z"
            fill={color}
            fillOpacity="0.3"
            stroke={color}
            strokeWidth="1"
            transform={`rotate(${deg} 90 90)`}
          />
        ))}
        <circle cx="90" cy="90" r="10" fill={color} fillOpacity="0.8" />
        <circle cx="90" cy="90" r="4" fill="#FAF9F5" />
      </svg>
      <span className="mt-2 text-xs tracking-wider text-[#4B586E]">{title}</span>
    </div>
  );
}

interface JharokhaFrameProps {
  children: React.ReactNode;
  variant?: 'arch' | 'card' | 'tile';
  className?: string;
}

/**
 * Handcrafted Rajasthani Jharokha wooden polished image frame featuring
 * beveled Sheesham/teak grain, antique brass fillet inlay, and sculpted
 * cusped Mehraab arch spandrels.
 */
export function JharokhaFrame({
  children,
  variant = 'card',
  className = '',
}: JharokhaFrameProps) {
  if (variant === 'tile') {
    return (
      <div className={`jharokha-wood-outer p-[6px] ${className}`}>
        <div className="jharokha-brass-inlay w-full h-full relative rounded-[2px]">
          {children}
          {/* Subtle carved corner cusp accents */}
          <svg
            viewBox="0 0 100 22"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 inset-x-0 w-full h-5 z-10"
            aria-hidden="true"
          >
            <path
              d="M0 0 H100 V6 Q88 6 84 14 Q76 4 64 10 Q56 2 50 1 Q44 2 36 10 Q24 4 16 14 Q12 6 0 6 Z"
              fill="#4A270E"
              fillOpacity="0.92"
            />
            <path
              d="M0 6 Q12 6 16 14 Q24 4 36 10 Q44 2 50 1 Q56 2 64 10 Q76 4 84 14 Q88 6 100 6"
              fill="none"
              stroke="#D6A52A"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      </div>
    );
  }

  if (variant === 'arch') {
    return (
      <div className={`jharokha-wood-arch-outer ${className}`}>
        {/* Top carved wood pediment groove */}
        <div className="flex items-center justify-center mb-1.5" aria-hidden="true">
          <svg viewBox="0 0 160 18" className="w-36 h-4" fill="none">
            <path
              d="M4 15 H156 M24 11 H136"
              stroke="#D6A52A"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
            <path
              d="M80 1 C84 5 86 9 80 14 C74 9 76 5 80 1 Z"
              fill="#D6A52A"
            />
            <circle cx="64" cy="9" r="1.8" fill="#F4A623" />
            <circle cx="96" cy="9" r="1.8" fill="#F4A623" />
          </svg>
        </div>

        <div className="jharokha-brass-inlay w-full relative rounded-t-[10px] rounded-b-[2px]">
          {children}

          {/* Carved Rajasthani cusped Mehraab wooden arch spandrels */}
          <svg
            viewBox="0 0 400 72"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 inset-x-0 w-full h-14 sm:h-16 z-10 drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="jharokhaWoodArch" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6D3C18" />
                <stop offset="60%" stopColor="#48250D" />
                <stop offset="100%" stopColor="#2F1607" />
              </linearGradient>
            </defs>
            <path
              d="M0 0 H400 V58 C382 56 368 44 352 44 C338 44 332 30 314 30 C296 30 288 18 268 20 C248 22 236 10 218 11 C208 11 203 6 200 2 C197 6 192 11 182 11 C164 10 152 22 132 20 C112 18 104 30 86 30 C68 30 62 44 48 44 C32 44 18 56 0 58 Z"
              fill="url(#jharokhaWoodArch)"
            />
            <path
              d="M0 58 C18 56 32 44 48 44 C62 44 68 30 86 30 C104 30 112 18 132 20 C152 22 164 10 182 11 C192 11 197 6 200 2 C203 6 208 11 218 11 C236 10 248 22 268 20 C288 18 296 30 314 30 C332 30 338 44 352 44 C368 44 382 56 400 58"
              fill="none"
              stroke="#E5B84B"
              strokeWidth="2.4"
            />
            <path
              d="M0 50 C18 48 32 37 46 37 C60 37 66 23 84 23 C101 23 110 12 130 13"
              fill="none"
              stroke="#F4A623"
              strokeWidth="0.9"
              strokeOpacity="0.6"
            />
            <path
              d="M400 50 C382 48 368 37 354 37 C340 37 334 23 316 23 C299 23 290 12 270 13"
              fill="none"
              stroke="#F4A623"
              strokeWidth="0.9"
              strokeOpacity="0.6"
            />
          </svg>

          {/* Side brass accent pilaster lines */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-[#D6A52A]/80 via-[#8C5A2B]/60 to-[#D6A52A]/80 z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-[3px] bg-gradient-to-b from-[#D6A52A]/80 via-[#8C5A2B]/60 to-[#D6A52A]/80 z-10"
            aria-hidden="true"
          />
        </div>

        {/* Carved wooden base sill (Jharokha ledge) */}
        <div className="jharokha-wood-sill" aria-hidden="true" />
      </div>
    );
  }

  // Default: polished wooden card frame with delicate cusped Jharokha top corners
  return (
    <div className={`jharokha-wood-outer ${className}`}>
      <div className="jharokha-brass-inlay w-full relative rounded-[2px]">
        {children}

        {/* Carved wooden Jharokha spandrel arch corners */}
        <svg
          viewBox="0 0 320 44"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-0 inset-x-0 w-full h-9 z-10 drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="jharokhaWoodCard" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6E3E19" />
              <stop offset="100%" stopColor="#3B1D0A" />
            </linearGradient>
          </defs>
          <path
            d="M0 0 H320 V36 C304 34 294 24 280 24 C266 24 258 12 242 12 C226 12 214 5 198 5 C176 5 166 2 160 1 C154 2 144 5 122 5 C106 5 94 12 78 12 C62 12 54 24 40 24 C26 24 16 34 0 36 Z"
            fill="url(#jharokhaWoodCard)"
          />
          <path
            d="M0 36 C16 34 26 24 40 24 C54 24 62 12 78 12 C94 12 106 5 122 5 C144 5 154 2 160 1 C166 2 176 5 198 5 C214 5 226 12 242 12 C258 12 266 24 280 24 C294 24 304 34 320 36"
            fill="none"
            stroke="#E5B84B"
            strokeWidth="1.8"
          />
        </svg>
      </div>
      <div className="jharokha-wood-sill h-[5px] mt-[5px]" aria-hidden="true" />
    </div>
  );
}
