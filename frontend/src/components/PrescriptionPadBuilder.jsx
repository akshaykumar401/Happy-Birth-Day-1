import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { animate } from 'animejs';
import { Check, ClipboardCheck, Stethoscope, ArrowRight, Sparkles, Stamp } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchPinkChristmasBurst, launchSideSalvo } from '../utils/celebrationEffects';
import { MedicalCrossBadge, HollySprig, EcgPulseLine } from './MedicalChristmasIcons';

const PrescriptionPadBuilder = ({ onNext, partnerName = 'Shalini Pandey', careRxData }) => {
  const doses = careRxData?.doses || [];
  const [checkedIds, setCheckedIds] = useState(() => new Set([doses[0]?.id].filter(Boolean)));
  const [isStamped, setIsStamped] = useState(false);
  const [wellnessPct, setWellnessPct] = useState(Math.round((1 / Math.max(1, doses.length)) * 100));
  const containerRef = useRef(null);
  const prevPctRef = useRef(wellnessPct);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-rxpad-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-rxpad-sheet',
        { scale: 0.9, y: 24, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.72, ease: 'back.out(1.4)', clearProps: 'all', delay: 0.1 }
      );
      gsap.fromTo(
        '.gsap-dose-row',
        { x: -16, opacity: 0 },
        { x: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: 'power2.out', clearProps: 'all', delay: 0.25 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const animateWellnessTo = (target) => {
    const state = { val: prevPctRef.current };
    prevPctRef.current = target;
    animate(state, {
      val: target,
      duration: 480,
      ease: 'outExpo',
      onUpdate: () => setWellnessPct(Math.round(state.val)),
    });
  };

  const toggleDose = (id) => {
    audio.playTap();
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      const pct = Math.round((next.size / Math.max(1, doses.length)) * 100);
      animateWellnessTo(pct);
      return next;
    });
  };

  const handleStampApproved = () => {
    audio.playChimeSuccess();
    setCheckedIds(new Set(doses.map((d) => d.id)));
    animateWellnessTo(100);
    setIsStamped(true);
    launchPinkChristmasBurst({ particleCount: 120, spread: 100, origin: { x: 0.5, y: 0.55 } });
    setTimeout(() => launchSideSalvo(), 250);
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-3 sm:p-5 text-center select-none"
    >
      <div className="absolute w-[620px] h-[620px] rounded-full bg-radial from-violet-300/25 via-emerald-100/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-4 max-w-xl">
        <div className="gsap-rxpad-header inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-violet-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <ClipboardCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>{careRxData?.badge || 'Interactive Medical Tribute • Rx Form'}</span>
        </div>

        <h2 className="gsap-rxpad-header text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {careRxData?.title || 'Your Holiday Care Prescription'}
        </h2>
        <p className="gsap-rxpad-header text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          {careRxData?.subtitle}
        </p>
      </div>

      {/* Luxury Pink Prescription Sheet */}
      <div className="gsap-rxpad-sheet relative z-10 w-full max-w-2xl parchment-sheet rounded-3xl border-2 border-violet-300 p-5 sm:p-8 text-left overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-violet-500 via-amber-300 to-emerald-400" />
        <HollySprig className="w-12 h-7 absolute top-4 right-5" />

        {/* Sheet Clinical Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-violet-200 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <MedicalCrossBadge size={40} />
            <div>
              <h3 className="font-serif-luxury text-lg sm:text-xl font-bold text-violet-950 leading-tight">
                North Pole Wellness Clinic
              </h3>
              <span className="font-clinical-mono text-[10px] uppercase tracking-wider text-violet-600 font-semibold">
                Patient: {partnerName} • Dept: Healing & Guidance
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-violet-50 px-3 py-1.5 rounded-2xl border border-violet-200">
            <Stethoscope className="w-4 h-4 text-violet-600" />
            <div className="text-right">
              <span className="block text-[9px] font-clinical-mono uppercase text-violet-700/75 leading-none">
                Care Index
              </span>
              <span className="font-clinical-mono text-sm font-bold text-emerald-700 tabular-nums">
                {wellnessPct}%
              </span>
            </div>
          </div>
        </div>

        {/* Wellness Progress Meter */}
        <div className="mb-4">
          <div className="h-2.5 w-full rounded-full bg-violet-100 overflow-hidden border border-violet-200/70">
            <motion.div
              animate={{ width: `${wellnessPct}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-amber-400 to-emerald-500"
            />
          </div>
        </div>

        {/* Interactive Dose Checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
          {doses.map((dose) => {
            const isChecked = checkedIds.has(dose.id);
            return (
              <motion.button
                key={dose.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => toggleDose(dose.id)}
                data-cursor="Check"
                className={`gsap-dose-row p-3.5 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${
                  isChecked
                    ? 'bg-white border-emerald-400 shadow-[0_8px_18px_rgba(16,185,129,0.12)]'
                    : 'bg-white/72 hover:bg-white border-violet-200'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border-2 transition-colors ${
                    isChecked
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'bg-white border-violet-300 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-clinical-mono text-[9px] uppercase tracking-wider font-bold text-violet-600 block">
                    {dose.time}
                  </span>
                  <span className="font-serif-luxury text-sm font-bold text-violet-950 block leading-snug">
                    {dose.title}
                  </span>
                  <span className="text-[11px] text-violet-900/75 leading-snug block mt-0.5">
                    {dose.detail}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Signature Footer + Stamp */}
        <div className="relative flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pt-3 border-t border-violet-200">
          <div className="w-44">
            <EcgPulseLine color="#8b5cf6" height={24} strokeWidth={2} />
            <span className="font-clinical-mono text-[9px] uppercase tracking-widest text-violet-700/75 block -mt-0.5">
              Authorized Holiday Signature
            </span>
          </div>

          <AnimatePresence>
            {isStamped && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="animate-stamp-slam absolute right-2 sm:right-4 bottom-2 pointer-events-none px-4 py-1.5 rounded-xl border-[3px] border-emerald-600 bg-emerald-50/90 text-emerald-700 shadow-lg flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span className="font-clinical-mono font-black text-xs sm:text-sm tracking-[0.18em]">
                  APPROVED • RX 100%
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {!isStamped && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleStampApproved}
              className="py-2.5 px-5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-clinical-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Stamp className="w-4 h-4" />
              <span>Stamp Approved</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Next */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="relative z-10 mt-6 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
      >
        <span>{careRxData?.buttonNext || 'Open Gratitude & Blessing Letter'}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default PrescriptionPadBuilder;
