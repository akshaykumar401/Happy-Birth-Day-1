import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { animate } from 'animejs';
import { Compass, Sparkles, ArrowRight, Star } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchMiniSparkle, launchPinkChristmasBurst } from '../utils/celebrationEffects';
import { BethlehemStar } from './MedicalChristmasIcons';

const CONNECTIONS = [
  [0, 1],
  [1, 3],
  [3, 5],
  [5, 4],
  [4, 2],
  [2, 0],
  [0, 5],
];

const MentorshipConstellation = ({ onNext, partnerName = 'Shalini Pandey', constellationData }) => {
  const stars = constellationData?.stars || [];
  const [litIds, setLitIds] = useState(() => new Set([stars[0]?.id || 1]));
  const [activeStar, setActiveStar] = useState(stars[0] || null);
  const containerRef = useRef(null);
  const starRefs = useRef({});

  const [bgDots] = useState(() =>
    Array.from({ length: 42 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 96 + 2}%`,
      top: `${Math.random() * 92 + 4}%`,
      size: Math.random() * 2.5 + 1,
      delay: Math.random() * 3,
      dur: Math.random() * 2.5 + 2,
    }))
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-const-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-const-sky',
        { scale: 0.9, opacity: 0, y: 20 },
        { scale: 1, opacity: 1, y: 0, duration: 0.8, ease: 'back.out(1.4)', clearProps: 'all', delay: 0.1 }
      );
      gsap.fromTo(
        '.gsap-const-line',
        { strokeDashoffset: 120 },
        { strokeDashoffset: 0, stagger: 0.1, duration: 1, ease: 'power2.out', delay: 0.3 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleStarClick = (star, e) => {
    e.stopPropagation();
    audio.playTap();
    setActiveStar(star);

    const updated = new Set([...litIds, star.id]);
    setLitIds(updated);

    const btn = starRefs.current[star.id];
    if (btn) {
      animate(btn, {
        scale: [1, 1.48, 1.08],
        rotate: [0, 22, -10, 0],
        duration: 520,
        ease: 'outBack',
      });
    }

    launchMiniSparkle(e.clientX / window.innerWidth, e.clientY / window.innerHeight, [
      star.color,
      '#fde68a',
      '#ffffff',
    ]);

    if (updated.size === stars.length) {
      setTimeout(() => {
        audio.playChimeSuccess();
        launchPinkChristmasBurst({ particleCount: 110, spread: 95, origin: { x: 0.5, y: 0.45 } });
      }, 280);
    }
  };

  const handleLightAll = () => {
    audio.playChimeSuccess();
    setLitIds(new Set(stars.map((s) => s.id)));
    launchPinkChristmasBurst({ particleCount: 100, spread: 90, origin: { x: 0.5, y: 0.46 } });
  };

  const allLit = stars.length > 0 && litIds.size === stars.length;

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none"
    >
      <div className="absolute w-[620px] h-[620px] rounded-full bg-radial from-violet-300/30 via-amber-100/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-4 max-w-xl">
        <div className="gsap-const-header inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-amber-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <Compass className="w-3.5 h-3.5 text-amber-500" />
          <span>{constellationData?.badge || 'Guiding Compass • Starlight Tribute'}</span>
        </div>

        <h2 className="gsap-const-header text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {constellationData?.title || 'How You Guide My Path'}
        </h2>

        <p className="gsap-const-header text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          {constellationData?.subtitle}
        </p>

        <span className="mt-2 text-[11px] font-clinical-mono font-bold text-violet-700 bg-white/88 border border-violet-300 px-3 py-0.5 rounded-full shadow-xs">
          Stars Illuminated: {litIds.size} / {stars.length}
        </span>
      </div>

      {/* Royal Lavender Starlit Winter Sky Constellation Map */}
      <div className="gsap-const-sky relative z-10 w-full max-w-xl h-[360px] sm:h-[390px] rounded-[2rem] border-2 border-amber-200/80 bg-gradient-to-br from-[#231047] via-[#4c1d95] to-[#6d28d9] shadow-[0_26px_60px_rgba(46,16,101,0.34)] overflow-hidden">
        {/* Soft Internal Pink-Gold Nebula Glow */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-violet-400/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-4 right-10 w-48 h-48 rounded-full bg-amber-300/18 blur-3xl pointer-events-none" />

        {/* Ambient Tiny Sky Stars */}
        {bgDots.map((d) => (
          <span
            key={d.id}
            className="absolute rounded-full bg-white pointer-events-none"
            style={{
              left: d.left,
              top: d.top,
              width: `${d.size}px`,
              height: `${d.size}px`,
              boxShadow: '0 0 8px rgba(255,255,255,0.85)',
              animation: `fairyTwinkle ${d.dur}s infinite ease-in-out ${d.delay}s`,
            }}
          />
        ))}

        {/* SVG Connecting Star Beams */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          {CONNECTIONS.map(([aIdx, bIdx], i) => {
            const a = stars[aIdx];
            const b = stars[bIdx];
            if (!a || !b) return null;
            const bothLit = litIds.has(a.id) && litIds.has(b.id);
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={bothLit ? '#fde68a' : '#f9a8d4'}
                strokeWidth={bothLit ? '0.65' : '0.32'}
                strokeDasharray={bothLit ? '120' : '2 2'}
                className={`gsap-const-line ${bothLit ? 'animate-star-line' : ''}`}
                style={{
                  filter: bothLit ? 'drop-shadow(0 0 4px #fbbf24)' : 'none',
                  opacity: bothLit ? 0.95 : 0.38,
                }}
              />
            );
          })}
        </svg>

        {/* Interactive Constellation Star Nodes */}
        {stars.map((star) => {
          const isLit = litIds.has(star.id);
          const isSelected = activeStar?.id === star.id;
          return (
            <button
              key={star.id}
              ref={(el) => {
                starRefs.current[star.id] = el;
              }}
              onClick={(e) => handleStarClick(star, e)}
              data-cursor="Trace"
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-pointer group"
            >
              <div
                className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${
                  isSelected
                    ? 'scale-118 border-amber-200 shadow-[0_0_28px_rgba(251,191,36,0.9)]'
                    : isLit
                    ? 'border-white/90 shadow-[0_0_20px_rgba(244,114,182,0.7)] hover:scale-112'
                    : 'border-violet-200/60 bg-white/15 hover:scale-110'
                }`}
                style={{
                  backgroundColor: isLit ? star.color : 'rgba(255,255,255,0.16)',
                }}
              >
                {star.id === 1 && isLit ? (
                  <BethlehemStar className="w-8 h-8 animate-star-halo" />
                ) : (
                  <Star className={`w-5 h-5 ${isLit ? 'text-white fill-white/80' : 'text-violet-100'}`} />
                )}
              </div>
              <span
                className={`mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-clinical-mono font-bold tracking-wider transition-all ${
                  isSelected
                    ? 'bg-amber-300 text-violet-950 shadow-sm'
                    : 'bg-black/35 text-violet-50 border border-white/20'
                }`}
              >
                {star.label}
              </span>
            </button>
          );
        })}

        {/* Corner Label */}
        <span className="absolute bottom-3 left-4 text-[9px] font-clinical-mono uppercase tracking-[0.2em] text-violet-200/75">
          North Star Map • {partnerName}
        </span>
      </div>

      {/* Active Star Gratitude Card */}
      <AnimatePresence mode="wait">
        {activeStar && (
          <motion.div
            key={activeStar.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="relative z-10 w-full max-w-xl my-4 px-5 py-4 rounded-3xl glass-clinical flex items-center gap-4 text-left"
          >
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
              style={{ backgroundColor: activeStar.color }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-clinical-mono text-[10px] uppercase tracking-wider font-bold text-violet-600 block">
                Star #{activeStar.id} • {activeStar.label}
              </span>
              <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-950 font-semibold leading-snug">
                "{activeStar.note}"
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 mt-1">
        {!allLit && (
          <button
            onClick={handleLightAll}
            className="py-3 px-5 rounded-full bg-white/90 hover:bg-white border border-violet-300 text-violet-700 text-xs font-semibold cursor-pointer shadow-sm transition-colors"
          >
            Illuminate All Stars
          </button>
        )}

        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            audio.playTap();
            onNext();
          }}
          className="py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
        >
          <span>{constellationData?.buttonText || 'Inspect Vital Signs of Grace'}</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
};

export default MentorshipConstellation;
