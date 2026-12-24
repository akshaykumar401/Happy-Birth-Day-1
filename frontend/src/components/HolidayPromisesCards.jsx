import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  HeartPulse,
  Stethoscope,
  Star,
  Compass,
  Snowflake,
  Award,
  Sparkles,
  TreePine,
  Gift,
  ArrowRight,
} from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchMiniSparkle, launchPinkChristmasBurst } from '../utils/celebrationEffects';
import { HollySprig } from './MedicalChristmasIcons';

const CardIcon = ({ kind, className = 'w-6 h-6' }) => {
  switch (kind) {
    case 'heartpulse':
      return <HeartPulse className={className} />;
    case 'stethoscope':
      return <Stethoscope className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'snowflake':
      return <Snowflake className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    default:
      return <TreePine className={className} />;
  }
};

const HolidayPromisesCards = ({ onNext, adventData }) => {
  const cards = adventData?.cards || [];
  const [flippedIds, setFlippedIds] = useState(new Set());
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-advent-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-advent-card',
        { scale: 0.82, y: 24, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, stagger: 0.06, duration: 0.65, ease: 'back.out(1.4)', clearProps: 'all', delay: 0.1 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleToggleCard = (card, e) => {
    audio.playTap();
    setFlippedIds((prev) => {
      const next = new Set(prev);
      const wasFlipped = next.has(card.id);
      if (wasFlipped) {
        next.delete(card.id);
      } else {
        next.add(card.id);
        launchMiniSparkle(e.clientX / window.innerWidth, e.clientY / window.innerHeight, [
          card.color,
          '#fde68a',
          '#ffffff',
        ]);
        if (next.size === cards.length) {
          setTimeout(() => {
            audio.playChimeSuccess();
            launchPinkChristmasBurst({ particleCount: 120, spread: 100, origin: { x: 0.5, y: 0.5 } });
          }, 300);
        }
      }
      return next;
    });
  };

  const handleFlipAll = () => {
    audio.playChimeSuccess();
    setFlippedIds(new Set(cards.map((c) => c.id)));
    launchPinkChristmasBurst({ particleCount: 110, spread: 100, origin: { x: 0.5, y: 0.5 } });
  };

  const allFlipped = cards.length > 0 && flippedIds.size === cards.length;

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-3 sm:p-5 text-center select-none"
    >
      <div className="absolute w-[640px] h-[640px] rounded-full bg-radial from-violet-300/28 via-emerald-100/18 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-5 max-w-xl">
        <div className="gsap-advent-header inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-emerald-300 text-emerald-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <Gift className="w-3.5 h-3.5 text-violet-500" />
          <span>{adventData?.badge || 'Advent Calendar • 8 Pocket Blessings'}</span>
        </div>

        <h2 className="gsap-advent-header text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {adventData?.title || 'Flip Every Christmas Wish'}
        </h2>
        <p className="gsap-advent-header text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          {adventData?.subtitle}
        </p>

        <span className="mt-2 text-[11px] font-clinical-mono font-bold text-violet-700 bg-white/88 border border-violet-300 px-3.5 py-0.5 rounded-full shadow-xs">
          Opened: {flippedIds.size} / {cards.length}
        </span>
      </div>

      {/* 8-Card 3D Flip Grid */}
      <div className="relative z-10 w-full max-w-4xl grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 px-1">
        {cards.map((card) => {
          const isFlipped = flippedIds.has(card.id);
          return (
            <div
              key={card.id}
              onClick={(e) => handleToggleCard(card, e)}
              data-cursor={isFlipped ? 'Fold' : 'Flip'}
              className="gsap-advent-card perspective-1000 h-44 sm:h-48 cursor-pointer"
            >
              <div
                className={`relative w-full h-full transition-transform duration-650 preserve-3d ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* FRONT */}
                <div className="absolute inset-0 backface-hidden rounded-3xl overflow-hidden shimmer-hover bg-gradient-to-br from-white via-[#f7f3ff] to-[#ede9fe] border-2 border-violet-200 hover:border-violet-400 shadow-[0_14px_30px_rgba(109,40,217,0.12)] flex flex-col items-center justify-center p-4">
                  <HollySprig className="w-9 h-5 absolute top-2 right-2 opacity-80" />
                  <span className="text-[9px] font-clinical-mono uppercase tracking-widest font-bold text-violet-600/80 mb-2">
                    {card.label}
                  </span>
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md mb-2"
                    style={{ backgroundColor: card.color }}
                  >
                    <CardIcon kind={card.kind} className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif-luxury text-sm sm:text-base font-bold text-violet-950 leading-tight">
                    {card.frontTitle}
                  </h3>
                  <span className="text-[10px] font-clinical-mono text-violet-500 font-semibold mt-1">
                    Tap to open
                  </span>
                </div>

                {/* BACK */}
                <div
                  className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl p-4 flex flex-col items-center justify-between text-white shadow-[0_16px_34px_rgba(109,40,217,0.22)] border-2 border-white/70"
                  style={{
                    background: `linear-gradient(145deg, ${card.color}, #4c1d95)`,
                  }}
                >
                  <span className="text-[9px] font-clinical-mono uppercase tracking-[0.18em] bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                    {card.tag}
                  </span>
                  <p className="font-handwriting-cute text-lg sm:text-xl leading-snug font-semibold text-white my-auto">
                    "{card.message}"
                  </p>
                  <span className="text-[9px] font-clinical-mono text-amber-200 font-bold tracking-wider">
                    DEC 25 • BLESSED
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 mt-6">
        {!allFlipped && (
          <button
            onClick={handleFlipAll}
            className="py-3 px-5 rounded-full bg-white/90 hover:bg-white border border-violet-300 text-violet-700 text-xs font-semibold cursor-pointer shadow-sm transition-colors"
          >
            Flip All 8 Cards Open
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
          <span>{adventData?.buttonText || 'View 10 Cherished Portraits'}</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
};

export default HolidayPromisesCards;
