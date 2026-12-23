import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  Stethoscope,
  Compass,
  Snowflake,
  Sparkles,
  RotateCcw,
  Star,
} from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { getOrdinal } from '../data';
import {
  launchPinkChristmasBurst,
  launchSideSalvo,
  launchMiniSparkle,
} from '../utils/celebrationEffects';
import { BethlehemStar, HollySprig, EcgPulseLine, MedicalCrossBadge } from './MedicalChristmasIcons';
import Mini3DHeartOrnament from './Mini3DHeartOrnament';
import { getPerfConfig } from '../utils/deviceTier';

const BlessingIcon = ({ kind, className = 'w-5 h-5' }) => {
  switch (kind) {
    case 'stethoscope':
      return <Stethoscope className={className} />;
    case 'compass':
      return <Compass className={className} />;
    default:
      return <Snowflake className={className} />;
  }
};

const GrandFinaleCelebration = ({
  onRestart,
  partnerName = 'Divya Rani',
  partnerAge = 20,
  senderName = 'With Endless Gratitude',
  finaleData,
}) => {
  const [activeBlessing, setActiveBlessing] = useState(0);
  const [floatingIcons, setFloatingIcons] = useState([]);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const idRef = useRef(0);

  const blessings = finaleData?.blessings || [
    {
      id: 1,
      kind: 'stethoscope',
      title: 'Healing Grace',
      text: 'May your medical path overflow with clarity, courage, and countless grateful smiles from the lives you touch.',
    },
    {
      id: 2,
      kind: 'compass',
      title: 'Guiding North Star',
      text: 'Thank you for always leading with honesty, patience, and kindness. You inspire everyone who learns from you.',
    },
    {
      id: 3,
      kind: 'snowflake',
      title: 'Christmas Blessings',
      text: 'May peace, cozy laughter, glowing health, and answered prayers accompany you through every season.',
    },
  ];

  useEffect(() => {
    const gctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-finale-hero',
        { scale: 0.88, y: 24, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.8, ease: 'back.out(1.4)', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-blessing-card',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.12, duration: 0.6, ease: 'power2.out', clearProps: 'all', delay: 0.25 }
      );
    }, containerRef);

    launchPinkChristmasBurst({ particleCount: 150, spread: 120, origin: { x: 0.5, y: 0.48 } });
    setTimeout(() => launchSideSalvo(), 320);
    audio.playChimeSuccess();

    // Heart & Starburst Pink-Gold Fireworks Canvas
    const canvas = canvasRef.current;
    if (!canvas) return () => gctx.revert();
    const ctx = canvas.getContext('2d');

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const perf = getPerfConfig();
    let animationFrameId;
    let isHidden = document.hidden;
    const onVisibility = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);
    const particles = [];

    const createFirework = (cx, cy) => {
      const colors = ['#ec4899', '#f472b6', '#fbbf24', '#fde68a', '#10b981', '#e0f2fe', '#ffffff'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const isHeart = Math.random() > 0.35;
      const scale = Math.random() * 0.14 + 0.22;
      const count = perf.fireworkParticles;

      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        let vx;
        let vy;
        if (isHeart) {
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const spd = Math.random() * 0.35 + 1.05;
          vx = hx * scale * spd * 0.22;
          vy = hy * scale * spd * 0.22;
        } else {
          // 8-point Christmas Starburst
          const r = i % 2 === 0 ? 3.2 : 1.5;
          vx = Math.cos(t) * r * (Math.random() * 0.35 + 0.85);
          vy = Math.sin(t) * r * (Math.random() * 0.35 + 0.85);
        }
        particles.push({
          x: cx,
          y: cy,
          vx,
          vy,
          alpha: 1,
          color,
          size: Math.random() * 2.4 + 1.8,
        });
      }
    };

    const interval = setInterval(() => {
      if (isHidden) return;
      createFirework(
        Math.random() * canvas.width * 0.74 + canvas.width * 0.13,
        Math.random() * canvas.height * 0.38 + 60
      );
    }, perf.fireworkIntervalMs);

    const render = () => {
      if (!isHidden) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.036;
          p.alpha -= 0.015;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          if (!perf.isLowEnd) {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      clearInterval(interval);
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', handleResize);
      gctx.revert();
    };
  }, []);

  const triggerExtraCelebration = () => {
    audio.playChimeSuccess();
    launchPinkChristmasBurst({ particleCount: 140, spread: 115, origin: { x: 0.5, y: 0.52 } });
    setTimeout(() => launchSideSalvo(), 220);
  };

  const handleSendBlessings = (e) => {
    audio.playTap();
    idRef.current += 1;
    const id = idRef.current;
    const symbols = ['❄', '⭐', '💗', '🎄', '✨', '🩺'];
    const rect = containerRef.current?.getBoundingClientRect();
    const x = rect && e?.clientX ? e.clientX - rect.left : window.innerWidth / 2;
    const y = rect && e?.clientY ? e.clientY - rect.top : 260;

    setFloatingIcons((prev) => [...prev.slice(-7), { id, x, y, symbol: symbols[id % symbols.length] }]);
    setTimeout(() => {
      setFloatingIcons((prev) => prev.filter((k) => k.id !== id));
    }, 1400);

    launchMiniSparkle(
      (e?.clientX || window.innerWidth / 2) / window.innerWidth,
      (e?.clientY || 300) / window.innerHeight
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[86vh] w-full flex flex-col items-center justify-center p-3 sm:p-6 text-center select-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none w-full h-full z-0" />

      {floatingIcons.map((k) => (
        <span
          key={k.id}
          className="absolute z-50 pointer-events-none text-3xl floating-petal"
          style={{ left: k.x, top: k.y }}
        >
          {k.symbol}
        </span>
      ))}

      <div className="gsap-finale-hero relative z-10 flex flex-col items-center max-w-2xl px-2 my-auto">
        {/* Top Crest */}
        <div className="flex flex-col items-center mb-3">
          <div className="flex items-center gap-2 px-4 py-1 rounded-full bg-white/90 border border-amber-300 shadow-[0_6px_18px_rgba(245,158,11,0.25)] mb-3">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            <span className="font-clinical-mono font-bold text-[10px] sm:text-xs uppercase tracking-[0.18em] text-pink-950">
              Healer • Guide • Christmas Star
            </span>
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          </div>

          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={handleSendBlessings}
            data-cursor="Bless"
            className="relative flex items-center justify-center cursor-pointer"
            title="Tap to shower Christmas blessings!"
          >
            <div className="absolute inset-4 rounded-full bg-radial from-pink-400/35 via-amber-200/25 to-transparent blur-2xl pointer-events-none" />
            <Mini3DHeartOrnament size={156} />
            <BethlehemStar className="w-7 h-7 absolute top-2 right-2 animate-star-halo pointer-events-none" />
            <MedicalCrossBadge size={24} className="absolute bottom-3 right-3 pointer-events-none" />
          </motion.button>
        </div>

        <span className="font-clinical-mono text-[11px] uppercase tracking-[0.24em] text-emerald-700 font-bold mb-1">
          {finaleData?.badge || 'MERRY CHRISTMAS & HAPPY BIRTHDAY'}
        </span>

        <h1 className="text-4xl sm:text-6xl font-serif-luxury text-pink-950 font-semibold leading-tight mb-1">
          HAPPY {getOrdinal(partnerAge)} BIRTHDAY,
          <span className="font-script-romantic text-5xl sm:text-7xl lg:text-8xl rose-gold-shimmer block mt-1 font-bold leading-none">
            {partnerName}
          </span>
        </h1>

        <p className="text-xs sm:text-sm text-pink-900/80 font-medium max-w-lg mt-2 mb-4">
          May every season ahead bring you radiant health, steady grace, fulfilling medical milestones, and Christmas peace.
        </p>

        {/* 3 Interactive Blessing Amulets */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3 my-2">
          {blessings.map((b, idx) => {
            const active = activeBlessing === idx;
            return (
              <motion.div
                key={b.id}
                whileHover={{ y: -3 }}
                onClick={() => {
                  audio.playTap();
                  setActiveBlessing(idx);
                }}
                className={`gsap-blessing-card p-4 rounded-2xl cursor-pointer transition-all border-2 text-left flex flex-col gap-2 ${
                  active
                    ? 'bg-white border-pink-500 shadow-[0_12px_28px_rgba(236,72,153,0.22)] ring-2 ring-pink-200'
                    : 'bg-white/84 hover:bg-white border-pink-200 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-sm ${
                    idx === 0 ? 'bg-pink-500' : idx === 1 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}>
                    <BlessingIcon kind={b.kind} className="w-4 h-4" />
                  </div>
                  <span className="font-serif-luxury font-bold text-sm text-pink-950">
                    {b.title}
                  </span>
                </div>
                <p className="font-handwriting-cute text-lg text-pink-900 font-semibold leading-snug">
                  "{b.text}"
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Toast Decree */}
        <div className="w-full parchment-sheet rounded-3xl p-6 sm:p-8 my-4 text-pink-950 border-2 border-pink-300 relative text-left overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-pink-500 via-amber-300 to-emerald-400" />
          <HollySprig className="w-13 h-7 absolute top-4 right-5" />

          <span className="font-clinical-mono text-[10px] uppercase tracking-widest text-pink-700 font-bold block mb-2">
            Birthday & Christmas Blessing Decree
          </span>

          <div className="max-w-xs mb-2 opacity-80">
            <EcgPulseLine color="#ec4899" height={24} strokeWidth={2} />
          </div>

          <p className="font-handwriting-cute text-2xl sm:text-[26px] text-pink-950 leading-relaxed font-medium">
            "{finaleData?.wishesText}"
          </p>

          <div className="mt-4 pt-3 border-t border-pink-200 flex justify-between items-end">
            <span className="font-clinical-mono text-[10px] text-emerald-700 font-bold">
              Merry Christmas • Dec 2026
            </span>
            <span className="font-script-romantic text-3xl text-pink-600 font-bold">
              {senderName}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-lg mt-2">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={triggerExtraCelebration}
            className="flex-1 py-3.5 px-6 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-400 hover:to-rose-400 text-white font-serif-luxury tracking-wide text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(236,72,153,0.34)] cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>Fireworks & Snow Burst</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSendBlessings}
            className="py-3.5 px-5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-serif-luxury font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Snowflake className="w-4 h-4 text-emerald-600" />
            <span>Send Blessings</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRestart}
            className="py-3.5 px-5 rounded-full bg-white hover:bg-pink-50 border-2 border-pink-300 text-pink-700 font-serif-luxury font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{finaleData?.replayText || 'Replay'}</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default GrandFinaleCelebration;
