import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  Camera,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  ArrowRight,
  Mail,
} from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { HollySprig, MedicalCrossBadge } from './MedicalChristmasIcons';

const MemoryLanePolaroids = ({ onNext, partnerName = 'Divya Rani', memoriesData = [] }) => {
  const [memories] = useState(memoriesData);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [viewMode, setViewMode] = useState('spotlight');
  const containerRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-lane-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-hero-polaroid',
        { scale: 0.9, opacity: 0, y: 24 },
        { scale: 1, opacity: 1, y: 0, duration: 0.72, ease: 'back.out(1.4)', clearProps: 'all', delay: 0.08 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleSelectPhoto = (idx) => {
    if (idx === currentIndex) return;
    audio.playTap();
    setIsFlipped(false);
    setCurrentIndex(idx);
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { scale: 0.94, opacity: 0.65 },
        { scale: 1, opacity: 1, duration: 0.38, ease: 'power2.out', clearProps: 'all' }
      );
    }
  };

  const handleNext = () => handleSelectPhoto((currentIndex + 1) % memories.length);
  const handlePrev = () => handleSelectPhoto((currentIndex - 1 + memories.length) % memories.length);
  const handleFlip = () => {
    audio.playTap();
    setIsFlipped((f) => !f);
  };

  const current = memories[currentIndex] || memories[0] || {};

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-3 sm:p-5 text-center select-none overflow-hidden"
    >
      <div className="absolute w-[640px] h-[640px] rounded-full bg-radial from-pink-300/25 via-amber-100/15 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="gsap-lane-header relative z-10 flex flex-col items-center mb-3 max-w-xl">
        <span className="font-clinical-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-pink-700 font-bold mb-1">
          10 Keepsake Portraits • Holiday Album
        </span>
        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-pink-950 font-semibold leading-tight">
          Gallery of Grace
        </h2>
        <p className="text-xs sm:text-sm text-pink-900/75 font-medium mt-1 max-w-md">
          Celebrating the poise, warmth, and brilliance of <strong className="text-pink-700">{partnerName}</strong>. Tap a card to read the Christmas note on the back.
        </p>

        {/* Framer Motion Shared layoutId Toggle */}
        <div className="relative flex items-center gap-1 mt-3 bg-white/90 border border-pink-300/80 p-1 rounded-full shadow-sm">
          {[
            { id: 'spotlight', label: 'Spotlight', Icon: Camera },
            { id: 'grid', label: 'All 10 Portraits', Icon: LayoutGrid },
          ].map(({ id, label, Icon }) => {
            const active = viewMode === id;
            return (
              <button
                key={id}
                onClick={() => setViewMode(id)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active ? 'text-white' : 'text-pink-700 hover:text-pink-950'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="galleryModePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 shadow-sm"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SPOTLIGHT MODE */}
      {viewMode === 'spotlight' && (
        <div className="relative z-10 w-full max-w-xl flex flex-col items-center my-2">
          <div
            ref={cardRef}
            className="gsap-hero-polaroid relative w-80 sm:w-96 min-h-[460px] perspective-[1200px]"
          >
            <div
              onClick={handleFlip}
              className={`w-full h-full relative transition-transform duration-700 cursor-pointer [transform-style:preserve-3d] ${
                isFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}
            >
              {/* FRONT */}
              <div className="w-full h-full bg-white p-4 sm:p-5 pb-6 rounded-3xl shadow-[0_22px_50px_rgba(219,39,119,0.18)] flex flex-col items-center border-2 border-pink-200/90 [backface-visibility:hidden] relative">
                {/* Festive Washi Tape & Holly */}
                <div className="absolute -top-3 flex items-center justify-center z-10">
                  <div className="px-4 h-6 bg-gradient-to-r from-pink-200 via-amber-100 to-pink-200 rounded-xs shadow-xs rotate-1 border border-pink-300/60 flex items-center gap-1.5">
                    <span className="text-[10px] text-pink-800 font-clinical-mono tracking-wider font-bold">
                      PORTRAIT #{currentIndex + 1}
                    </span>
                  </div>
                </div>
                <HollySprig className="w-10 h-6 absolute -top-2.5 -right-2 rotate-12 z-20" />

                <div className="w-full h-72 sm:h-80 bg-pink-50 rounded-2xl overflow-hidden relative shadow-inner mt-2 border border-pink-100">
                  <img
                    src={current.img}
                    alt={current.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pink-950/20 via-transparent to-transparent pointer-events-none" />
                </div>

                <div className="w-full mt-3.5 px-2 text-center flex flex-col items-center">
                  <h3 className="font-serif-luxury text-base font-bold text-pink-950">
                    {current.title}
                  </h3>
                  <p className="font-handwriting-cute text-xl sm:text-2xl text-pink-900 font-semibold leading-snug mt-0.5">
                    {current.caption}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] font-clinical-mono text-pink-700 font-bold uppercase tracking-wider bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-200">
                      {current.date}
                    </span>
                    <span className="text-[11px] text-pink-600 font-medium">
                      Tap to flip for note
                    </span>
                  </div>
                </div>
              </div>

              {/* BACK POSTCARD */}
              <div className="absolute inset-0 w-full h-full bg-[#fff9fc] p-6 sm:p-7 rounded-3xl shadow-[0_22px_50px_rgba(219,39,119,0.2)] flex flex-col justify-between border-2 border-pink-300 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <div className="flex justify-between items-start border-b border-pink-200 pb-3">
                  <div className="flex items-center gap-2.5 text-left">
                    <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-serif-luxury text-sm font-bold text-pink-950 block">
                        A Note for {partnerName}
                      </span>
                      <span className="text-[10px] text-pink-600 font-clinical-mono">
                        {current.date} • Holiday Keepsake
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-14 border-2 border-dashed border-emerald-400 rounded-md flex flex-col items-center justify-center text-[8px] text-emerald-700 font-clinical-mono font-bold bg-white">
                    <span>DEC 25</span>
                    <MedicalCrossBadge size={18} className="my-0.5" />
                    <span>BLESS</span>
                  </div>
                </div>

                <div className="my-auto py-3 text-left">
                  <p className="font-handwriting-cute text-2xl sm:text-3xl text-pink-950 font-semibold leading-relaxed">
                    "{current.secretNote}"
                  </p>
                </div>

                <div className="border-t border-pink-200 pt-3 flex justify-between items-center text-xs">
                  <span className="font-clinical-mono text-[10px] text-pink-700 font-medium">
                    Tap to view photo
                  </span>
                  <span className="font-script-romantic text-2xl text-pink-600 font-bold">
                    With Gratitude
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between w-full max-w-sm mt-3 px-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handlePrev}
              className="w-10 h-10 rounded-full bg-white hover:bg-pink-50 border-2 border-pink-300 text-pink-700 flex items-center justify-center cursor-pointer shadow-sm"
              title="Previous"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleFlip}
              className="py-2 px-4 rounded-full bg-white hover:bg-pink-50 border border-pink-300 text-xs font-semibold text-pink-700 shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{isFlipped ? 'Show Photo' : 'Read Note'}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleNext}
              className="w-10 h-10 rounded-full bg-white hover:bg-pink-50 border-2 border-pink-300 text-pink-700 flex items-center justify-center cursor-pointer shadow-sm"
              title="Next"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Filmstrip */}
          <div className="w-full max-w-2xl mt-4 px-2">
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 pt-1 px-1 [&::-webkit-scrollbar]:hidden">
              {memories.map((m, idx) => (
                <button
                  key={m.id || idx}
                  onClick={() => handleSelectPhoto(idx)}
                  className={`relative shrink-0 w-16 h-20 sm:w-20 sm:h-24 p-1.5 bg-white rounded-xl cursor-pointer transition-all border-2 ${
                    currentIndex === idx
                      ? 'border-pink-500 scale-105 shadow-[0_0_16px_rgba(236,72,153,0.4)] ring-2 ring-pink-200'
                      : 'border-pink-200 hover:border-pink-400 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="w-full h-11 sm:h-14 bg-pink-50 rounded-lg overflow-hidden">
                    <img src={m.img} alt={m.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[9px] font-clinical-mono font-bold text-pink-950 mt-1">
                    #{idx + 1}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GRID MODE */}
      {viewMode === 'grid' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-4xl my-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 px-2">
            {memories.map((m, idx) => {
              const tilts = ['-rotate-1', 'rotate-1', '-rotate-2', 'rotate-2'];
              return (
                <motion.div
                  key={m.id || idx}
                  whileHover={{ scale: 1.04, rotate: 0, zIndex: 20 }}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setIsFlipped(false);
                    setViewMode('spotlight');
                  }}
                  className={`bg-white p-3.5 pb-4 rounded-2xl shadow-[0_12px_28px_rgba(219,39,119,0.12)] border-2 border-pink-200 hover:border-pink-400 cursor-pointer ${tilts[idx % tilts.length]}`}
                >
                  <div className="w-16 h-3.5 mx-auto -mt-5 bg-pink-200/85 rounded-xs border border-pink-300/60" />
                  <div className="w-full h-52 bg-pink-50 rounded-xl overflow-hidden mt-1.5 shadow-inner">
                    <img src={m.img} alt={m.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  </div>
                  <div className="mt-2.5 text-center">
                    <h4 className="font-serif-luxury text-sm font-bold text-pink-950">{m.title}</h4>
                    <p className="font-handwriting-cute text-lg text-pink-900 font-semibold leading-tight mt-0.5">
                      {m.caption}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Next */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="relative z-10 mt-5 py-3.5 px-8 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-400 hover:to-rose-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(236,72,153,0.32)] cursor-pointer"
      >
        <span>Scratch Official Rx Ticket</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default MemoryLanePolaroids;
