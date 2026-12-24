import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import {
  ChevronLeft,
  ChevronRight,
  Users,
  Sparkles,
  X,
  ArrowRight,
  Maximize2,
} from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { HollySprig } from './MedicalChristmasIcons';

const MemoryLanePolaroids = ({
  onNext,
  partnerName = 'Shalini Pandey',
  memoriesData = [],
  togetherData = [],
}) => {
  const [albumTab, setAlbumTab] = useState('solo'); // 'solo' | 'together'
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxItem, setLightboxItem] = useState(null);
  const containerRef = useRef(null);

  const currentList = albumTab === 'solo' ? memoriesData : togetherData;
  const safeIdx = currentList.length > 0 ? Math.min(activeIdx, currentList.length - 1) : 0;
  const activeItem = currentList[safeIdx] || null;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-gal-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxItem(null);
      if (e.key === 'ArrowRight' && currentList.length > 1) {
        const idx = currentList.findIndex((x) => x.id === lightboxItem.id);
        setLightboxItem(currentList[(idx + 1) % currentList.length]);
      }
      if (e.key === 'ArrowLeft' && currentList.length > 1) {
        const idx = currentList.findIndex((x) => x.id === lightboxItem.id);
        setLightboxItem(currentList[(idx - 1 + currentList.length) % currentList.length]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem, currentList]);

  const goNext = () => {
    if (!currentList.length) return;
    audio.playTap();
    setActiveIdx((i) => (i + 1) % currentList.length);
  };

  const goPrev = () => {
    if (!currentList.length) return;
    audio.playTap();
    setActiveIdx((i) => (i - 1 + currentList.length) % currentList.length);
  };

  const switchAlbum = (tab) => {
    audio.playTap();
    setAlbumTab(tab);
    setActiveIdx(0);
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-3 sm:p-5 text-center select-none overflow-hidden"
    >
      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-4 max-w-2xl">
        <span className="gsap-gal-header inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-violet-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-2 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Curated Museum Gallery • {partnerName}</span>
        </span>

        <h2 className="gsap-gal-header text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          Gallery of Grace &amp; Memories
        </h2>
        <p className="gsap-gal-header text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          First celebrating Didi&apos;s solo portraits, followed by a dedicated frame collection for memories together.
        </p>

        {/* Primary Album Switcher: Didi's Portraits vs Moments With Didi */}
        <div className="gsap-gal-header flex flex-wrap items-center justify-center gap-2 mt-3.5">
          <div className="relative flex items-center gap-1 bg-white/90 border border-violet-300 p-1 rounded-full shadow-sm">
            {[
              { id: 'solo', label: `Didi's Portraits (${memoriesData.length})` },
              { id: 'together', label: `With Didi (${togetherData.length})`, Icon: Users },
            ].map(({ id, label, Icon }) => {
              const active = albumTab === id;
              return (
                <button
                  key={id}
                  onClick={() => switchAlbum(id)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active ? 'text-white' : 'text-violet-700 hover:text-violet-950'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="albumTabPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 shadow-sm"
                    />
                  )}
                  {Icon && <Icon className="w-3.5 h-3.5 relative z-10" />}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty State for "With Didi" when no photos together are added yet */}
      {albumTab === 'together' && togetherData.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-xl parchment-sheet rounded-[2rem] border-2 border-violet-200 p-8 sm:p-10 my-4 flex flex-col items-center"
        >
          <HollySprig className="w-12 h-7 mb-2" />
          <div className="w-14 h-14 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center mb-3 shadow-inner">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="font-serif-luxury text-2xl font-bold text-violet-950 mb-1.5">
            Memories With {partnerName}
          </h3>
          <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-900/90 leading-relaxed max-w-md">
            &ldquo;Some of the best moments are the guidance, conversations, and respect shared quietly — this space is always saved for memories with you, Didi.&rdquo;
          </p>
        </motion.div>
      ) : (
        /* ================= 3D ARCH COVERFLOW DECK ================= */
        <div className="relative z-10 w-full max-w-4xl flex flex-col items-center my-2">
          <div className="relative w-full h-[380px] sm:h-[430px] flex items-center justify-center perspective-1000">
            {currentList.map((item, idx) => {
              let offset = idx - safeIdx;
              const half = Math.floor(currentList.length / 2);
              if (currentList.length > 3) {
                if (offset > half) offset -= currentList.length;
                if (offset < -half) offset += currentList.length;
              }
              const abs = Math.abs(offset);
              if (abs > 2) return null;

              const isCenter = offset === 0;
              return (
                <motion.div
                  key={item.id}
                  initial={false}
                  animate={{
                    x: offset * (typeof window !== 'undefined' && window.innerWidth < 640 ? 92 : 165),
                    scale: isCenter ? 1 : abs === 1 ? 0.8 : 0.64,
                    rotateY: offset * -22,
                    opacity: isCenter ? 1 : abs === 1 ? 0.72 : 0.36,
                    zIndex: 30 - abs * 10,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  onClick={() => {
                    if (isCenter) setLightboxItem(item);
                    else {
                      audio.playTap();
                      setActiveIdx(idx);
                    }
                  }}
                  data-cursor={isCenter ? 'Zoom' : 'View'}
                  className="absolute w-64 sm:w-76 h-[345px] sm:h-[395px] rounded-t-[999px] rounded-b-[2rem] overflow-hidden border-[3px] border-amber-200 bg-white shadow-[0_26px_55px_rgba(76,29,149,0.24)] cursor-pointer group"
                >
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-violet-950/85 via-violet-950/15 to-transparent" />

                  {isCenter && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxItem(item);
                      }}
                      className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/85 text-violet-700 flex items-center justify-center shadow-md cursor-pointer"
                      title="Open fullscreen"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <div className="absolute bottom-4 inset-x-4 text-left text-white">
                    <span className="text-[9px] font-clinical-mono uppercase tracking-[0.2em] text-amber-200 font-bold">
                      {item.date} • {idx + 1}/{currentList.length}
                    </span>
                    <h3 className="font-serif-luxury text-lg sm:text-xl font-bold leading-tight">
                      {item.title}
                    </h3>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Nav Controls + Active Sincere Note */}
          <div className="flex items-center gap-3 mb-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={goPrev}
              className="w-10 h-10 rounded-full bg-white hover:bg-violet-50 border-2 border-violet-300 text-violet-700 flex items-center justify-center shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <span className="font-clinical-mono text-xs font-bold text-violet-800 px-3 py-1 rounded-full bg-white/85 border border-violet-200">
              {safeIdx + 1} / {currentList.length}
            </span>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={goNext}
              className="w-10 h-10 rounded-full bg-white hover:bg-violet-50 border-2 border-violet-300 text-violet-700 flex items-center justify-center shadow-sm cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>

          {activeItem && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="w-full max-w-xl glass-clinical rounded-3xl px-6 py-4 text-center"
              >
                <p className="text-xs sm:text-sm text-violet-800 font-semibold mb-1">
                  {activeItem.caption}
                </p>
                <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-950 font-semibold leading-snug">
                  &ldquo;{activeItem.secretNote}&rdquo;
                </p>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-[100] bg-violet-950/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl rounded-3xl overflow-hidden bg-white shadow-2xl grid grid-cols-1 md:grid-cols-2"
            >
              <button
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 text-violet-800 flex items-center justify-center shadow-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="h-80 md:h-[460px] bg-violet-50">
                <img src={lightboxItem.img} alt={lightboxItem.title} className="w-full h-full object-cover" />
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between text-left parchment-sheet">
                <div>
                  <span className="font-clinical-mono text-[10px] uppercase tracking-widest text-emerald-700 font-bold">
                    {lightboxItem.date} • {partnerName}
                  </span>
                  <h3 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-violet-950 mt-1">
                    {lightboxItem.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-violet-800/80 font-medium mt-2">
                    {lightboxItem.caption}
                  </p>
                  <p className="font-handwriting-cute text-2xl text-violet-950 font-semibold leading-relaxed mt-4">
                    &ldquo;{lightboxItem.secretNote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-violet-200 flex items-center justify-between">
                  <span className="font-script-romantic text-2xl text-violet-600 font-bold">
                    With Respect
                  </span>
                  <span className="text-[10px] font-clinical-mono text-violet-700/70">
                    Press Esc to close
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="relative z-10 mt-6 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.32)] cursor-pointer"
      >
        <span>Scratch Official Rx Ticket</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default MemoryLanePolaroids;
