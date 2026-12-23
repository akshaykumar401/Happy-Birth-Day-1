// Custom Medical + Christmas + Pink SVG Artwork Components

export const EcgPulseLine = ({ className = '', color = '#ec4899', strokeWidth = 2.2, height = 36 }) => (
  <svg
    viewBox="0 0 600 60"
    fill="none"
    preserveAspectRatio="none"
    className={`w-full overflow-visible ${className}`}
    style={{ height }}
    aria-hidden="true"
  >
    {/* Subtle baseline track */}
    <path
      d="M0 32 L145 32 L162 24 L176 32 L212 32 L226 38 L244 8 L262 54 L278 20 L292 32 L322 32 L338 22 L356 32 L438 32 L454 25 L468 32 L600 32"
      stroke={color}
      strokeOpacity="0.18"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Animated glowing pulse trace */}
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
    {/* Left holly leaf */}
    <path
      d="M40 22 C30 10, 14 8, 4 18 C14 22, 16 32, 8 36 C22 34, 32 30, 40 22 Z"
      fill="url(#hollyGreenA)"
      stroke="#047857"
      strokeWidth="1"
    />
    {/* Right holly leaf */}
    <path
      d="M40 22 C50 10, 66 8, 76 18 C66 22, 64 32, 72 36 C58 34, 48 30, 40 22 Z"
      fill="url(#hollyGreenB)"
      stroke="#047857"
      strokeWidth="1"
    />
    {/* Leaf veins */}
    <path d="M38 22 L14 22 M42 22 L66 22" stroke="#a7f3d0" strokeWidth="1" strokeOpacity="0.65" />
    {/* Pink-ruby berries */}
    <circle cx="40" cy="18" r="5" fill="#ec4899" stroke="#fff" strokeWidth="1" />
    <circle cx="35" cy="24" r="4.3" fill="#f43f5e" stroke="#fff" strokeWidth="0.9" />
    <circle cx="45" cy="24" r="4.3" fill="#db2777" stroke="#fff" strokeWidth="0.9" />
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
        <stop stopColor="#f472b6" />
        <stop offset="1" stopColor="#db2777" />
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
    {/* Outer soft flare */}
    <circle cx="40" cy="40" r="22" fill="#fde68a" fillOpacity="0.28" />
    {/* 8-point North / Christmas Star */}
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

export const StethoscopeHeartCrest = ({ className = 'w-44 h-44' }) => (
  <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="roseGoldRing" x1="0" y1="0" x2="200" y2="200">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="40%" stopColor="#f59e0b" />
        <stop offset="70%" stopColor="#f472b6" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id="pinkVelvetHeart" x1="30" y1="30" x2="170" y2="170">
        <stop offset="0%" stopColor="#f9a8d4" />
        <stop offset="45%" stopColor="#ec4899" />
        <stop offset="100%" stopColor="#9d174d" />
      </linearGradient>
      <linearGradient id="tubingPink" x1="0" y1="0" x2="200" y2="200">
        <stop offset="0%" stopColor="#fbcfe8" />
        <stop offset="50%" stopColor="#ec4899" />
        <stop offset="100%" stopColor="#be185d" />
      </linearGradient>
    </defs>

    {/* Subtle pine wreath arcs at bottom */}
    <path
      d="M42 138 C64 176, 136 176, 158 138"
      stroke="#10b981"
      strokeWidth="6"
      strokeLinecap="round"
      strokeDasharray="1 10"
      opacity="0.7"
    />

    {/* Rose-gold outer decorative circle */}
    <circle cx="100" cy="100" r="88" stroke="url(#roseGoldRing)" strokeWidth="3" strokeDasharray="6 4" opacity="0.75" />

    {/* Heart-shaped Velvet Center */}
    <path
      d="M100 156 C58 128, 36 102, 36 74 C36 52, 53 38, 72 38 C85 38, 94 45, 100 54 C106 45, 115 38, 128 38 C147 38, 164 52, 164 74 C164 102, 142 128, 100 156 Z"
      fill="url(#pinkVelvetHeart)"
      stroke="url(#roseGoldRing)"
      strokeWidth="4.5"
    />

    {/* Gloss highlight */}
    <path
      d="M54 68 C54 55, 65 48, 76 50"
      stroke="#ffffff"
      strokeWidth="4"
      strokeLinecap="round"
      opacity="0.45"
    />

    {/* Stylized Stethoscope Ear-tubes wrapping around heart */}
    <path
      d="M66 26 C52 26, 42 42, 46 66 C52 104, 72 132, 100 144 C128 132, 148 104, 154 66 C158 42, 148 26, 134 26"
      stroke="url(#tubingPink)"
      strokeWidth="7"
      strokeLinecap="round"
      fill="none"
    />
    {/* Metal rose-gold earpieces */}
    <circle cx="67" cy="26" r="5" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
    <circle cx="133" cy="26" r="5" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
    {/* Lower stethoscope lead + chestpiece bell */}
    <path
      d="M100 144 C100 166, 118 176, 138 172 C152 169, 158 156, 152 146"
      stroke="url(#roseGoldRing)"
      strokeWidth="5.5"
      strokeLinecap="round"
      fill="none"
    />
    <circle cx="148" cy="142" r="10.5" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
    <circle cx="148" cy="142" r="5" fill="#ec4899" />

    {/* Tiny ECG line inside heart */}
    <path
      d="M62 94 L78 94 L84 82 L92 108 L100 72 L108 104 L115 88 L121 94 L138 94"
      stroke="#fffbeb"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="animate-ecg-draw"
    />
  </svg>
);
