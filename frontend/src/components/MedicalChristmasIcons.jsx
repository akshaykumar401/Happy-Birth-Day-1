// Custom Medical + Christmas + Pink SVG Artwork Components

export const EcgPulseLine = ({ className = '', color = '#8b5cf6', strokeWidth = 2.2, height = 36 }) => (
  <svg
    viewBox="0 0 600 60"
    fill="none"
    preserveAspectRatio="none"
    className={`w-full overflow-visible ${className}`}
    style={{ height }}
    aria-hidden="true"
  >
    <path
      d="M0 32 L145 32 L162 24 L176 32 L212 32 L226 38 L244 8 L262 54 L278 20 L292 32 L322 32 L338 22 L356 32 L438 32 L454 25 L468 32 L600 32"
      stroke={color}
      strokeOpacity="0.18"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M0 32 L145 32 L162 24 L176 32 L212 32 L226 38 L244 8 L262 54 L278 20 L292 32 L322 32 L338 22 L356 32 L438 32 L454 25 L468 32 L600 32"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="animate-ecg-draw"
      style={{ filter: `drop-shadow(0 0 6px ${color}aa)` }}
    />
  </svg>
);

export const HollySprig = ({ className = 'w-10 h-6' }) => (
  <svg viewBox="0 0 80 42" fill="none" className={className} aria-hidden="true">
    <path
      d="M40 22 C30 10, 14 8, 4 18 C14 22, 16 32, 8 36 C22 34, 32 30, 40 22 Z"
      fill="url(#hollyGreenA)"
      stroke="#047857"
      strokeWidth="1"
    />
    <path
      d="M40 22 C50 10, 66 8, 76 18 C66 22, 64 32, 72 36 C58 34, 48 30, 40 22 Z"
      fill="url(#hollyGreenB)"
      stroke="#047857"
      strokeWidth="1"
    />
    <path d="M38 22 L14 22 M42 22 L66 22" stroke="#a7f3d0" strokeWidth="1" strokeOpacity="0.65" />
    <circle cx="40" cy="18" r="5" fill="#8b5cf6" stroke="#fff" strokeWidth="1" />
    <circle cx="35" cy="24" r="4.3" fill="#a78bfa" stroke="#fff" strokeWidth="0.9" />
    <circle cx="45" cy="24" r="4.3" fill="#8b5cf6" stroke="#fff" strokeWidth="0.9" />
    <circle cx="38.5" cy="16.5" r="1.3" fill="#fff" fillOpacity="0.85" />
    <circle cx="33.5" cy="22.5" r="1.1" fill="#fff" fillOpacity="0.8" />
    <defs>
      <linearGradient id="hollyGreenA" x1="4" y1="12" x2="40" y2="32">
        <stop stopColor="#34d399" />
        <stop offset="1" stopColor="#047857" />
      </linearGradient>
      <linearGradient id="hollyGreenB" x1="40" y1="12" x2="76" y2="32">
        <stop stopColor="#10b981" />
        <stop offset="1" stopColor="#065f46" />
      </linearGradient>
    </defs>
  </svg>
);

export const MedicalCrossBadge = ({ size = 28, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="url(#medBadgePink)" stroke="#fde68a" strokeWidth="1.5" />
    <path
      d="M16.5 11 H23.5 V16.5 H29 V23.5 H23.5 V29 H16.5 V23.5 H11 V16.5 H16.5 Z"
      fill="#ffffff"
      style={{ filter: 'drop-shadow(0 1px 2px rgba(157,23,77,0.25))' }}
    />
    <defs>
      <linearGradient id="medBadgePink" x1="4" y1="4" x2="36" y2="36">
        <stop stopColor="#a78bfa" />
        <stop offset="1" stopColor="#6d28d9" />
      </linearGradient>
    </defs>
  </svg>
);

export const BethlehemStar = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="starGlowCenter" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="45%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#f59e0b" />
      </radialGradient>
    </defs>
    <circle cx="40" cy="40" r="22" fill="#fde68a" fillOpacity="0.28" />
    <path
      d="M40 4 L45 30 L64 16 L50 35 L76 40 L50 45 L64 64 L45 50 L40 76 L35 50 L16 64 L30 45 L4 40 L30 35 L16 16 L35 30 Z"
      fill="url(#starGlowCenter)"
      stroke="#fff"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <circle cx="40" cy="40" r="6" fill="#ffffff" />
  </svg>
);
