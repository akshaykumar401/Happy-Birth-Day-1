import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { Snowflake, Sparkles, ArrowRight, RefreshCw } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchPinkChristmasBurst } from '../utils/celebrationEffects';
import { create3DSnowGlobe } from '../utils/customThreeModels';
import ThreeStage from './ThreeStage';

const ChristmasSnowGlobe = ({ onNext, partnerName = 'Shalini Pandey', snowGlobeData }) => {
  const blessings = snowGlobeData?.blessings || [];
  const [blessingIndex, setBlessingIndex] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);
  const [isBlizzard, setIsBlizzard] = useState(false);
  const containerRef = useRef(null);
  const globeRef = useRef(null);
  const blizzardRef = useRef(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-globe-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const setup3D = useCallback(({ scene }) => {
    const globe = create3DSnowGlobe(1.0);
    globe.position.y = -0.25;
    scene.add(globe);
    globeRef.current = globe;

    const { innerSnow, miniTree } = globe.userData;

    return (t, dt) => {
      blizzardRef.current = Math.max(0, blizzardRef.current - dt * 0.55);
      const boost = blizzardRef.current;

      if (miniTree?.userData?.star) {
        miniTree.userData.star.rotation.y = t * 1.4;
      }

      // Swirl 3D snow inside the glass dome
      const pos = innerSnow.geometry.getAttribute('position');
      const { speeds, count } = innerSnow.userData;
      for (let i = 0; i < count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i) - dt * speeds[i] * (0.45 + boost * 2.8);
        let z = pos.getZ(i);

        x += Math.sin(t * 1.6 + i) * dt * (0.12 + boost * 1.4);
        z += Math.cos(t * 1.5 + i) * dt * (0.12 + boost * 1.4);

        const dist = Math.hypot(x, y - 1.64, z);
        if (y < 1.12 || dist > 1.12) {
          y = 2.45 - Math.random() * 0.3;
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * 0.72;
          x = Math.cos(a) * r;
          z = Math.sin(a) * r;
        }
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true;
    };
  }, []);

  const handleShakeGlobe = () => {
    audio.playChimeSuccess();
    setShakeCount((c) => c + 1);
    setBlessingIndex((prev) => (prev + 1) % Math.max(1, blessings.length));
    setIsBlizzard(true);
    blizzardRef.current = 1.6;

    if (globeRef.current) {
      gsap.fromTo(
        globeRef.current.rotation,
        { z: -0.22 },
        { z: 0, duration: 0.95, ease: 'elastic.out(1.2, 0.25)' }
      );
      gsap.fromTo(
        globeRef.current.position,
        { y: 0.08 },
        { y: -0.25, duration: 0.85, ease: 'bounce.out' }
      );
    }

    launchPinkChristmasBurst({
      particleCount: 72,
      spread: 85,
      origin: { x: 0.5, y: 0.44 },
      includeSnow: true,
    });

    setTimeout(() => setIsBlizzard(false), 2100);
  };

  const currentBlessing = blessings[blessingIndex] || {};

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none"
    >
      <div className="absolute w-[620px] h-[620px] rounded-full bg-radial from-sky-200/30 via-violet-200/25 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-2 max-w-xl">
        <div className="gsap-globe-header inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-sky-200 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <Snowflake className="w-3.5 h-3.5 text-sky-400 animate-spin-slow" />
          <span>{snowGlobeData?.badge || '3D Glass Snow Globe'}</span>
        </div>

        <h2 className="gsap-globe-header text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {snowGlobeData?.title || 'The Pink Christmas Snow Globe'}
        </h2>
        <p className="gsap-globe-header text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          Orbit the 3D frosted glass globe around {partnerName}&apos;s pink pine &amp; medical cottage — tap Shake for a blizzard!
        </p>
      </div>

      {/* REAL 3D Snow Globe Stage */}
      <div className="relative z-10 w-full max-w-md h-80 sm:h-92">
        <ThreeStage
          className="w-full h-full"
          cameraPos={[0, 1.85, 5.2]}
          cameraTarget={[0, 1.25, 0]}
          fov={42}
          autoRotate
          autoRotateSpeed={0.85}
          enableZoom
          cursorLabel="Orbit Globe"
          onSetup={setup3D}
        />
      </div>

      {/* Shake Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={handleShakeGlobe}
        className="relative z-10 mt-1 py-2.5 px-6 rounded-full bg-white/92 hover:bg-white border-2 border-sky-300 text-violet-700 text-xs font-semibold flex items-center gap-2 shadow-sm cursor-pointer"
      >
        <RefreshCw className={`w-3.5 h-3.5 text-sky-500 ${isBlizzard ? 'animate-spin' : ''}`} />
        <span>
          Shake 3D Snow Globe {shakeCount > 0 ? `(${shakeCount}×)` : ''}
        </span>
      </motion.button>

      {/* Revealed Blessing Scroll */}
      <AnimatePresence mode="wait">
        <motion.div
          key={blessingIndex}
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="relative z-10 w-full max-w-lg my-3 px-6 py-4 rounded-3xl parchment-sheet border-2 border-violet-200/90"
        >
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-clinical-mono uppercase tracking-widest font-bold text-emerald-700 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>
              {currentBlessing.tag} • {blessingIndex + 1}/{blessings.length}
            </span>
          </div>
          <p className="font-handwriting-cute text-2xl sm:text-[26px] text-violet-950 font-semibold leading-snug">
            &ldquo;{currentBlessing.text}&rdquo;
          </p>
        </motion.div>
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="relative z-10 mt-1 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
      >
        <span>{snowGlobeData?.buttonText || 'Make Your Christmas Birthday Wish'}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default ChristmasSnowGlobe;
