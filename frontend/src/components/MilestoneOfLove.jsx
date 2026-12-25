import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Activity, Award, Compass, Stethoscope, HeartPulse, ArrowRight, Sparkles } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { EcgPulseLine } from './MedicalChristmasIcons';

const IconPick = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'award':
      return <Award className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'stethoscope':
      return <Stethoscope className={className} />;
    default:
      return <HeartPulse className={className} />;
  }
};

const MilestoneOfLove = ({ onNext, partnerName = 'Shalini Pandey', milestoneData }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-vital-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-vital-card',
        { scale: 0.86, y: 24, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, stagger: 0.1, duration: 0.65, ease: 'back.out(1.4)', clearProps: 'all', delay: 0.1 }
      );
      gsap.fromTo(
        '.gsap-vital-quote',
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power2.out', clearProps: 'all', delay: 0.4 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const metrics = milestoneData?.metrics || [
    {
      label: 'BHU Spirit',
      sub: 'Discipline & Excellence',
      tag: 'PRIDE • 01',
      value: '100%',
      icon: 'award',
      border: 'border-violet-300',
      badge: 'bg-violet-50 text-violet-700',
      color: 'text-violet-700',
      iconBg: 'from-violet-500 to-purple-400',
    },
    {
      label: 'Guidance',
      sub: 'Steady & Sincere',
      tag: 'SUPPORT • 02',
      value: '∞',
      icon: 'compass',
      border: 'border-amber-300',
      badge: 'bg-amber-50 text-amber-700',
      color: 'text-amber-700',
      iconBg: 'from-amber-400 to-yellow-500',
    },
    {
      label: 'Dedication',
      sub: "Healer's Commitment",
      tag: 'CARE • 03',
      value: '24/7',
      icon: 'stethoscope',
      border: 'border-emerald-300',
      badge: 'bg-emerald-50 text-emerald-700',
      color: 'text-emerald-700',
      iconBg: 'from-emerald-400 to-teal-500',
    },
    {
      label: 'Best Wishes',
      sub: 'Always Wishing You Well',
      tag: 'SEASON • 04',
      value: 'Dec 25',
      icon: 'heartpulse',
      border: 'border-rose-300',
      badge: 'bg-rose-50 text-rose-700',
      color: 'text-rose-700',
      iconBg: 'from-rose-500 to-violet-500',
    },
  ];

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none"
    >
      <div className="relative z-10 flex flex-col items-center mb-4 max-w-xl">
        <div className="gsap-vital-header inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-violet-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-2 shadow-sm">
          <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          <span>{milestoneData?.badge || 'Vital Signs • Qualities That Inspire Me'}</span>
        </div>

        <h2 className="gsap-vital-header text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {milestoneData?.title || 'Timeless Grace & Dedication'}
        </h2>
        <p className="gsap-vital-header text-xs sm:text-sm text-violet-900/75 font-medium mt-1.5 max-w-md">
          {milestoneData?.subtitle || `A quiet tribute to the respect, dedication, and kindness that define ${partnerName}:`}
        </p>
      </div>

      {/* Featured White-Coat Medical Portrait Card */}
      {milestoneData?.featuredPhoto?.img && (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-3xl glass-clinical rounded-[2rem] p-4 sm:p-5 mb-4 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 sm:gap-6 items-center text-left overflow-hidden"
        >
          <div className="relative mx-auto sm:mx-0 w-44 sm:w-full h-56 sm:h-60 rounded-2xl overflow-hidden border-2 border-amber-200/90 shadow-[0_14px_32px_rgba(76,29,149,0.22)] shrink-0">
            <img
              src={milestoneData.featuredPhoto.img}
              alt={milestoneData.featuredPhoto.title || partnerName}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-violet-950/35 via-transparent to-transparent pointer-events-none" />
          </div>

          <div className="flex flex-col justify-center px-1 sm:pr-2">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-violet-100 border border-violet-300 text-violet-700 font-clinical-mono text-[10px] uppercase tracking-wider font-bold mb-2">
              <Stethoscope className="w-3.5 h-3.5 text-violet-600" />
              <span>{milestoneData.featuredPhoto.badge}</span>
            </span>

            <h3 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-violet-950 leading-tight mb-2">
              {milestoneData.featuredPhoto.title}
            </h3>

            <p className="font-handwriting-cute text-lg sm:text-xl text-violet-950/90 leading-relaxed">
              &ldquo;{milestoneData.featuredPhoto.message}&rdquo;
            </p>

            <div className="mt-3 pt-2.5 border-t border-violet-200/80 flex items-center gap-1.5 text-[10px] font-clinical-mono uppercase tracking-widest text-emerald-700 font-bold">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Dedicated with sincere respect • {partnerName}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Live Clinical ECG Strip Panel */}
      <div className="relative z-10 w-full max-w-3xl glass-clinical rounded-3xl px-4 sm:px-6 pt-3 pb-2 mb-4">
        <div className="flex items-center justify-between text-[10px] font-clinical-mono uppercase tracking-wider font-semibold text-violet-700/80 mb-1">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Chart: {partnerName} • IMS-BHU</span>
          </span>
          <span className="text-emerald-700">Respect: 100% • Kindness: ∞</span>
        </div>
        <EcgPulseLine color="#8b5cf6" height={42} strokeWidth={2.6} />
      </div>

      {/* 4 Age-Free Timeless Pillar Cards */}
      <div className="relative z-10 w-full max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {metrics.map((m) => (
          <motion.div
            key={m.label}
            whileHover={{ y: -5, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className={`gsap-vital-card bg-white/92 rounded-3xl p-4 sm:p-5 border-2 ${m.border} shadow-[0_14px_30px_rgba(109,40,217,0.12)] flex flex-col items-center justify-between`}
          >
            <span className={`text-[9px] font-clinical-mono font-bold px-2 py-0.5 rounded-full ${m.badge} mb-2`}>
              {m.tag}
            </span>
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${m.iconBg} text-white flex items-center justify-center shadow-md mb-2`}>
              <IconPick name={m.icon} className="w-5 h-5" />
            </div>
            <span className={`text-2xl sm:text-3xl font-serif-luxury font-bold ${m.color} leading-none`}>
              {m.value}
            </span>
            <span className="text-[11px] font-clinical-mono uppercase tracking-widest text-violet-950 font-bold mt-1.5">
              {m.label}
            </span>
            <span className="text-[11px] text-violet-800/75 font-medium mt-0.5">{m.sub}</span>
          </motion.div>
        ))}
      </div>

      {/* Sincere Quote */}
      <div className="gsap-vital-quote relative z-10 max-w-xl my-5 px-6 py-4 rounded-3xl parchment-sheet border border-violet-300/80">
        <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-950 font-semibold leading-relaxed">
          &ldquo;{milestoneData?.quote}&rdquo;
        </p>
      </div>

      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="relative z-10 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.32)] cursor-pointer"
      >
        <span>{milestoneData?.buttonText || 'Shake the Christmas Snow Globe'}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default MilestoneOfLove;
