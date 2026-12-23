import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { animate } from 'animejs';
import { Activity, Award, Sun, Clock, HeartPulse, ArrowRight } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { EcgPulseLine } from './MedicalChristmasIcons';

const MilestoneOfLove = ({ onNext, partnerName = 'Divya Rani', age = 20, milestoneData }) => {
  const [values, setValues] = useState({ years: 0, days: 0, hours: 0, minutes: 0 });
  const containerRef = useRef(null);

  const parsedAge = parseInt(age, 10) || 20;
  const targetDays = parsedAge * 365 + Math.floor(parsedAge / 4);
  const targetHours = targetDays * 24;
  const targetMinutes = targetHours * 60;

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

    // Smooth counter choreography powered by Anime.js v5
    const tracker = { years: 0, days: 0, hours: 0, minutes: 0 };
    const anim = animate(tracker, {
      years: parsedAge,
      days: targetDays,
      hours: targetHours,
      minutes: targetMinutes,
      duration: 1500,
      ease: 'outExpo',
      onUpdate: () => {
        setValues({
          years: Math.round(tracker.years),
          days: Math.round(tracker.days),
          hours: Math.round(tracker.hours),
          minutes: Math.round(tracker.minutes),
        });
      },
    });

    return () => {
      anim.pause();
      ctx.revert();
    };
  }, [parsedAge, targetDays, targetHours, targetMinutes]);

  const metrics = [
    {
      label: 'Years',
      sub: 'Of Grace & Poise',
      tag: 'VITAL • 01',
      value: values.years,
      icon: Award,
      border: 'border-pink-300',
      badge: 'bg-pink-50 text-pink-700',
      color: 'text-pink-700',
      iconBg: 'from-pink-500 to-rose-400',
    },
    {
      label: 'Days',
      sub: 'Of Warmth & Light',
      tag: 'VITAL • 02',
      value: values.days.toLocaleString(),
      icon: Sun,
      border: 'border-amber-300',
      badge: 'bg-amber-50 text-amber-700',
      color: 'text-amber-700',
      iconBg: 'from-amber-400 to-yellow-500',
    },
    {
      label: 'Hours',
      sub: 'Of Guiding Wisdom',
      tag: 'VITAL • 03',
      value: values.hours.toLocaleString(),
      icon: Clock,
      border: 'border-emerald-300',
      badge: 'bg-emerald-50 text-emerald-700',
      color: 'text-emerald-700',
      iconBg: 'from-emerald-400 to-teal-500',
    },
    {
      label: 'Minutes',
      sub: 'Of Healing Spirit',
      tag: 'VITAL • 04',
      value: values.minutes.toLocaleString(),
      icon: HeartPulse,
      border: 'border-rose-300',
      badge: 'bg-rose-50 text-rose-700',
      color: 'text-rose-700',
      iconBg: 'from-rose-500 to-pink-500',
    },
  ];

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none"
    >
      <div className="absolute w-[560px] h-[560px] rounded-full bg-radial from-pink-200/35 via-emerald-100/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-4 max-w-xl">
        <div className="gsap-vital-header inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-pink-300 text-pink-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-2 shadow-sm">
          <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          <span>{milestoneData?.badge || 'Vital Signs • Chart of an Inspiring Life'}</span>
        </div>

        <h2 className="gsap-vital-header text-3xl sm:text-5xl font-serif-luxury text-pink-950 font-semibold leading-tight">
          A Lifetime of Healing Light
        </h2>
        <p className="gsap-vital-header text-xs sm:text-sm text-pink-900/75 font-medium mt-1.5 max-w-md">
          Tracking every remarkable moment <strong className="text-pink-700">{partnerName}</strong> has brightened this world:
        </p>
      </div>

      {/* Live Clinical ECG Strip Panel */}
      <div className="relative z-10 w-full max-w-3xl glass-clinical rounded-3xl px-4 sm:px-6 pt-3 pb-2 mb-4">
        <div className="flex items-center justify-between text-[10px] font-clinical-mono uppercase tracking-wider font-semibold text-pink-700/80 mb-1">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Patient Chart: Radiant & Thriving</span>
          </span>
          <span className="text-emerald-700">HR: Steady • Kindness: ∞</span>
        </div>
        <EcgPulseLine color="#ec4899" height={42} strokeWidth={2.6} />
      </div>

      {/* 4 Vital Sign Metric Cards */}
      <div className="relative z-10 w-full max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.label}
              whileHover={{ y: -5, scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className={`gsap-vital-card bg-white/92 backdrop-blur-md rounded-3xl p-4 sm:p-5 border-2 ${m.border} shadow-[0_14px_30px_rgba(219,39,119,0.12)] flex flex-col items-center justify-between`}
            >
              <span className={`text-[9px] font-clinical-mono font-bold px-2 py-0.5 rounded-full ${m.badge} mb-2`}>
                {m.tag}
              </span>
              <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${m.iconBg} text-white flex items-center justify-center shadow-md mb-2`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-2xl sm:text-3xl font-serif-luxury font-bold ${m.color} leading-none tabular-nums`}>
                {m.value}
              </span>
              <span className="text-[11px] font-clinical-mono uppercase tracking-widest text-pink-950 font-bold mt-1.5">
                {m.label}
              </span>
              <span className="text-[11px] text-pink-800/75 font-medium mt-0.5">{m.sub}</span>
            </motion.div>
          );
        })}
      </div>

      {/* Quote Prescription Note */}
      <div className="gsap-vital-quote relative z-10 max-w-xl my-5 px-6 py-4 rounded-3xl parchment-sheet border border-pink-300/80">
        <p className="font-handwriting-cute text-xl sm:text-2xl text-pink-950 font-semibold leading-relaxed">
          "{milestoneData?.quote}"
        </p>
      </div>

      {/* Next Button */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="relative z-10 py-3.5 px-8 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-400 hover:to-rose-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(236,72,153,0.32)] cursor-pointer"
      >
        <span>{milestoneData?.buttonText || 'Make Your Christmas Birthday Wish'}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default MilestoneOfLove;
