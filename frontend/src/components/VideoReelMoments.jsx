import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Users,
  Sparkles,
  ArrowRight,
  Snowflake,
} from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchMiniSparkle } from '../utils/celebrationEffects';
import { HollySprig } from './MedicalChristmasIcons';

/**
 * 3D Photo-Story Gallery Showcase (Act 1: Didi's Portraits → Act 2: With Didi)
 * Pure GPU-accelerated 3D curved perspective carousel for silky 60fps even on low-end devices.
 */
const VideoReelMoments = ({
  onNext,
  partnerName = 'Shalini Pandey',
  soloPhotos = [],
  togetherPhotos = [],
  showcaseData,
}) => {
  const [act, setAct] = useState('solo'); // 'solo' | 'together'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const slides = act === 'solo' ? soloPhotos : togetherPhotos;
  const safeIdx = slides.length > 0 ? Math.min(currentIndex, slides.length - 1) : 0;
  const current = slides[safeIdx] || null;

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev + 1 >= slides.length) {
          if (act === 'solo' && togetherPhotos.length > 0) {
            setAct('together');
            return 0;
          }
          return 0;
        }
        return prev + 1;
      });
    }, 4200);
    return () => clearInterval(timer);
  }, [isAutoPlaying, slides.length, act, togetherPhotos.length]);

  const handleSwitchAct = (nextAct) => {
    audio.playTap();
    setAct(nextAct);
    setCurrentIndex(0);
  };

  const handleNext = () => {
    if (!slides.length) return;
    audio.playTap();
    setCurrentIndex((i) => (i + 1) % slides.length);
  };

  const handlePrev = () => {
    if (!slides.length) return;
    audio.playTap();
    setCurrentIndex((i) => (i - 1 + slides.length) % slides.length);
  };

  const handleStagePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-3 sm:p-6 text-center select-none overflow-hidden">
      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-3 max-w-xl px-2">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-violet-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-[0.18em] font-bold mb-1.5 shadow-xs">
          <Snowflake className="w-3.5 h-3.5 text-sky-400" />
          <span>{showcaseData?.badge || '3D Story Gallery • Photos First, Then Together'}</span>
        </span>
        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {showcaseData?.title || 'Moments of Grace & Gratitude'}
        </h2>
        <p className="text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          {showcaseData?.subtitle}
        </p>

        {/* Act 1 / Act 2 Switcher (only shown when both groups have photos) */}
        {togetherPhotos.length > 0 && (
          <div className="relative flex items-center gap-1 mt-3 bg-white/90 border border-violet-300 p-1 rounded-full shadow-xs">
            {[
              { id: 'solo', label: showcaseData?.soloLabel || "Act 1 • Didi's Portraits" },
              { id: 'together', label: `${showcaseData?.togetherLabel || 'Act 2 • With Didi'} (${togetherPhotos.length})`, Icon: Users },
            ].map(({ id, label, Icon }) => {
              const active = act === id;
              return (
                <button
                  key={id}
                  onClick={() => handleSwitchAct(id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active ? 'text-white' : 'text-violet-700 hover:text-violet-950'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="storyActPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 shadow-xs"
                    />
                  )}
                  {Icon && <Icon className="w-3.5 h-3.5 relative z-10" />}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main 3D Curved Carousel Stage */}
      {act === 'together' && togetherPhotos.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md min-h-[360px] rounded-[2rem] parchment-sheet border-2 border-violet-200 p-7 flex flex-col items-center justify-center my-4"
        >
          <HollySprig className="w-12 h-7 mb-2" />
          <Users className="w-10 h-10 text-violet-500 mb-3" />
          <h3 className="font-serif-luxury text-2xl font-bold text-violet-950">
            Memories With {partnerName}
          </h3>
          <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-900/90 mt-2 leading-relaxed">
            &ldquo;Always grateful for your calm guidance, kindness, and the positive role you play in my life.&rdquo;
          </p>
        </motion.div>
      ) : current ? (
        <div
          onPointerMove={handleStagePointerMove}
          onPointerLeave={resetTilt}
          className="relative z-10 w-full max-w-5xl flex flex-col items-center my-2"
        >
          {/* 3D Perspective Ring */}
          <div
            className="relative w-full h-[390px] sm:h-[455px] flex items-center justify-center"
            style={{ perspective: '1300px' }}
          >
            <motion.div
              animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: 'spring', stiffness: 150, damping: 22 }}
              className="relative w-full h-full flex items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {slides.map((item, idx) => {
                let offset = idx - safeIdx;
                const half = Math.floor(slides.length / 2);
                if (slides.length > 3) {
                  if (offset > half) offset -= slides.length;
                  if (offset < -half) offset += slides.length;
                }
                const abs = Math.abs(offset);
                if (abs > 2) return null;

                const isCenter = offset === 0;
                const spacing = isCompact ? 105 : 210;
                const zDepth = isCenter ? 60 : abs === 1 ? -110 : -240;
                const angleY = offset * -34;

                return (
                  <motion.div
                    key={item.id}
                    initial={false}
                    animate={{
                      x: offset * spacing,
                      z: zDepth,
                      rotateY: angleY,
                      scale: isCenter ? 1 : abs === 1 ? 0.8 : 0.64,
                      opacity: isCenter ? 1 : abs === 1 ? 0.72 : 0.34,
                    }}
                    transition={{ type: 'spring', stiffness: 210, damping: 26 }}
                    onClick={() => {
                      if (!isCenter) {
                        audio.playTap();
                        setCurrentIndex(idx);
                      } else {
                        setIsAutoPlaying((p) => !p);
                      }
                    }}
                    data-cursor={isCenter ? (isAutoPlaying ? 'Pause' : 'Play') : 'Focus'}
                    style={{
                      transformStyle: 'preserve-3d',
                      zIndex: 40 - abs * 10,
                    }}
                    className={`absolute w-[260px] sm:w-[300px] h-[350px] sm:h-[415px] rounded-[2rem] overflow-hidden cursor-pointer border-[3px] shadow-[0_30px_65px_rgba(76,29,149,0.28)] bg-violet-950 ${
                      isCenter ? 'border-amber-200' : 'border-violet-200/80'
                    }`}
                  >
                    {/* Story Segmented Progress Bars on Active 3D Frame */}
                    {isCenter && (
                      <div className="absolute top-3 left-3 right-3 z-30 flex gap-1 pointer-events-none">
                        {slides.map((s, sIdx) => (
                          <div key={s.id} className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden">
                            <div
                              className={`h-full bg-gradient-to-r from-violet-300 to-amber-200 transition-all duration-300 ${
                                sIdx <= safeIdx ? 'w-full' : 'w-0'
                              }`}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <img
                      src={item.img}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover ${isCenter && isAutoPlaying ? 'animate-ken-burns' : ''}`}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-violet-950/90 via-violet-950/15 to-transparent pointer-events-none" />

                    {/* Top Badge & Sparkle on Active Center */}
                    {isCenter && (
                      <div className="absolute top-6 left-3 right-3 z-30 flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-white text-[10px] font-clinical-mono uppercase tracking-wider">
                          {act === 'solo' ? 'Didi' : 'Together'} • {safeIdx + 1}/{slides.length}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            audio.playTap();
                            launchMiniSparkle(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
                          }}
                          className="w-7 h-7 rounded-full bg-violet-500 text-white flex items-center justify-center shadow cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Bottom Title */}
                    <div className="absolute bottom-4 inset-x-4 text-left text-white pointer-events-none">
                      <span className="text-[9px] font-clinical-mono uppercase tracking-[0.18em] text-amber-200 font-bold">
                        {item.date}
                      </span>
                      <h3 className="font-serif-luxury text-lg sm:text-xl font-bold leading-tight">
                        {item.title}
                      </h3>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* 3D Carousel Reflection Floor Glow */}
          <div
            className="w-72 sm:w-[460px] h-6 -mt-2 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(109,40,217,0.28) 0%, transparent 72%)',
            }}
          />

          {/* Controls */}
          <div className="flex items-center gap-3 mt-2 mb-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handlePrev}
              className="w-10 h-10 rounded-full bg-white hover:bg-violet-50 border-2 border-violet-300 text-violet-700 flex items-center justify-center shadow-sm cursor-pointer"
              title="Previous slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setIsAutoPlaying((p) => !p)}
              className="px-4 py-2 rounded-full bg-white hover:bg-violet-50 border border-violet-300 text-violet-700 text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              <span>{isAutoPlaying ? 'Pause' : 'Play'}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleNext}
              className="w-10 h-10 rounded-full bg-white hover:bg-violet-50 border-2 border-violet-300 text-violet-700 flex items-center justify-center shadow-sm cursor-pointer"
              title="Next slide"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Active Sincere Tribute Note */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full max-w-xl glass-clinical rounded-3xl px-6 py-4"
            >
              <p className="text-xs sm:text-sm text-violet-800 font-semibold mb-1">
                {current.caption}
              </p>
              <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-950 font-semibold leading-snug">
                &ldquo;{current.secretNote}&rdquo;
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : null}

      {/* Next */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="relative z-10 mt-5 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
      >
        <span>{showcaseData?.buttonNext || 'Grand Birthday & Christmas Finale'}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default VideoReelMoments;
