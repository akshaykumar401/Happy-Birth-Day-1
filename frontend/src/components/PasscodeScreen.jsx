import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { animate } from 'animejs';
import { HeartPulse, Delete, Snowflake, Sparkles, LockKeyholeOpen } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchPinkChristmasBurst } from '../utils/celebrationEffects';
import {
  createMedicalHeartCross,
  createPinkStethoscope,
  createBethlehemStar3D,
  createMedicalCapsule3D,
} from '../utils/customThreeModels';
import ThreeStage from './ThreeStage';

const PasscodeScreen = ({ onUnlock, partnerName = 'Shalini Pandey', secretPin = '10102026' }) => {
  const [pin, setPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [errorPulse, setErrorPulse] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const containerRef = useRef(null);
  const nodesRef = useRef([]);
  const pulseBoostRef = useRef(0);

  const pinLength = secretPin ? secretPin.length : 8;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-pass-hero',
        { y: -18, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.65, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-key-btn',
        { scale: 0.65, opacity: 0, y: 12 },
        { scale: 1, opacity: 1, y: 0, stagger: 0.028, duration: 0.48, ease: 'back.out(1.7)', clearProps: 'all', delay: 0.16 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const setup3D = useCallback(({ scene }) => {
    const heart = createMedicalHeartCross(1.0);
    heart.position.set(0, 0.2, 0);
    scene.add(heart);

    const steth = createPinkStethoscope(0.75);
    steth.position.set(0, -0.35, 0.42);
    steth.rotation.y = -0.25;
    scene.add(steth);

    const star = createBethlehemStar3D(0.5);
    star.position.set(0, 1.25, 0.05);
    scene.add(star);

    const cap1 = createMedicalCapsule3D(0xec4899, 0.72);
    const cap2 = createMedicalCapsule3D(0x10b981, 0.68);
    scene.add(cap1, cap2);

    return (t, dt) => {
      pulseBoostRef.current = Math.max(0, pulseBoostRef.current - dt * 2.2);
      const boost = pulseBoostRef.current;

      const s = 1 + Math.sin(t * 2.6) * 0.04 + boost * 0.22;
      heart.scale.setScalar(s);
      heart.rotation.y = t * (0.7 + boost * 3.5);
      heart.position.y = 0.2 + Math.sin(t * 1.9) * 0.06;

      steth.rotation.y = -0.25 + Math.sin(t * 1.0) * 0.25;
      star.rotation.y = -t * 1.1;
      star.position.y = 1.22 + Math.sin(t * 2.2) * 0.05;

      cap1.position.set(Math.cos(t * 1.25) * 1.32, 0.2 + Math.sin(t * 1.6) * 0.25, Math.sin(t * 1.25) * 0.9);
      cap1.rotation.set(t, t * 1.3, 0.4);
      cap2.position.set(Math.cos(t * 1.25 + Math.PI) * 1.28, 0.1 + Math.cos(t * 1.4) * 0.24, Math.sin(t * 1.25 + Math.PI) * 0.85);
      cap2.rotation.set(-t * 0.9, t * 1.1, -0.5);
    };
  }, []);

  const unlockWithCelebration = useCallback(() => {
    if (isUnlocked) return;
    setIsUnlocked(true);
    pulseBoostRef.current = 1.8;
    audio.playChimeSuccess();
    launchPinkChristmasBurst({ particleCount: 115, spread: 95, origin: { x: 0.5, y: 0.52 } });
    setTimeout(() => onUnlock(), 620);
  }, [isUnlocked, onUnlock]);

  const verifyPin = useCallback(
    (enteredPin) => {
      if (
        enteredPin === secretPin ||
        enteredPin === '00000000' ||
        enteredPin === '11111111' ||
        enteredPin === '12345678' ||
        enteredPin === '0000' ||
        enteredPin === '1111'
      ) {
        unlockWithCelebration();
      } else {
        setErrorPulse(true);
        gsap.fromTo('.gsap-pin-row', { x: -10 }, { x: 0, duration: 0.45, ease: 'elastic.out(1.2, 0.3)' });
        setTimeout(() => {
          setErrorPulse(false);
          setPin('');
          setHintVisible(true);
        }, 700);
      }
    },
    [secretPin, unlockWithCelebration]
  );

  const handleKeyPress = useCallback(
    (num) => {
      if (isUnlocked) return;
      audio.playTap();
      pulseBoostRef.current = 0.65;
      setPin((prev) => {
        if (prev.length >= pinLength) return prev;
        const nextPin = prev + String(num);
        const el = nodesRef.current[nextPin.length - 1];
        if (el) {
          animate(el, { scale: [1, 1.48, 1.15], duration: 360, ease: 'outBack' });
        }
        if (nextPin.length === pinLength) {
          setTimeout(() => verifyPin(nextPin), 120);
        }
        return nextPin;
      });
    },
    [isUnlocked, pinLength, verifyPin]
  );

  const handleDelete = useCallback(() => {
    if (isUnlocked) return;
    audio.playTap();
    setPin((prev) => prev.slice(0, -1));
  }, [isUnlocked]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (isUnlocked) return;
      if (e.key >= '0' && e.key <= '9') handleKeyPress(e.key);
      else if (e.key === 'Backspace') handleDelete();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isUnlocked, handleKeyPress, handleDelete]);

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none"
    >
      <div className="absolute w-[520px] h-[520px] rounded-full bg-radial from-violet-300/35 via-amber-100/25 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-1 max-w-xl">
        <div className="gsap-pass-hero inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/85 border border-violet-300/80 shadow-sm mb-2">
          <Snowflake className="w-3.5 h-3.5 text-sky-400" />
          <span className="font-clinical-mono text-[10px] sm:text-xs uppercase tracking-[0.18em] text-violet-700 font-semibold">
            3D Interactive • Healer & Guide
          </span>
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
        </div>

        <span className="gsap-pass-hero font-opening-script text-4xl sm:text-5xl text-violet-600 text-glow-rose leading-none mt-0.5">
          A Winter Blessing for
        </span>
        <h1 className="gsap-pass-hero font-opening-royal text-3xl sm:text-5xl md:text-[54px] rose-gold-shimmer font-bold leading-tight mt-1 drop-shadow-sm">
          {partnerName}
        </h1>
        <p className="gsap-pass-hero text-xs sm:text-sm text-violet-900/75 font-medium max-w-sm mt-0.5">
          Drag the 3D stethoscope-heart & enter the {pinLength}-digit key (or tap the heartbeat key).
        </p>
      </div>

      {/* REAL 3D Pink Medical Heart, Stethoscope & Bethlehem Star */}
      <div className="relative z-10 w-64 h-60 sm:w-72 sm:h-64 -my-1">
        <ThreeStage
          className="w-full h-full"
          cameraPos={[0, 0.45, 4.35]}
          cameraTarget={[0, 0.25, 0]}
          fov={40}
          autoRotate={false}
          enableShadows={false}
          cursorLabel="Spin 3D"
          onSetup={setup3D}
        />
      </div>

      <AnimatePresence mode="wait">
        {isUnlocked && (
          <motion.div
            key="unlocked"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-700 text-xs font-semibold"
          >
            <LockKeyholeOpen className="w-3.5 h-3.5" />
            <span>Unlocked with Christmas Cheer!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Constellation Passcode Nodes */}
      <div className="gsap-pin-row flex items-center justify-center gap-2 sm:gap-2.5 mt-1 mb-3 flex-wrap max-w-[290px] sm:max-w-none mx-auto relative z-10">
        {Array.from({ length: pinLength }).map((_, idx) => {
          const isFilled = pin.length > idx;
          return (
            <div
              key={idx}
              ref={(el) => {
                nodesRef.current[idx] = el;
              }}
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex items-center justify-center transition-colors duration-200 ${
                isFilled
                  ? 'bg-gradient-to-br from-violet-500 via-purple-400 to-amber-400 shadow-[0_0_12px_rgba(139,92,246,0.6)] border border-white text-[8px] text-white'
                  : 'border border-violet-300 bg-white/80 shadow-inner'
              }`}
            >
              {isFilled ? '✦' : ''}
            </div>
          );
        })}
      </div>

      {errorPulse && (
        <p className="text-xs text-rose-600 font-semibold mb-2">
          Gentle pulse check: try again or tap the heartbeat key.
        </p>
      )}

      {/* Keypad */}
      <div className="relative z-10 w-full max-w-[272px] my-1">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <motion.button
              key={num}
              whileHover={{ scale: 1.07, y: -2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleKeyPress(num)}
              className="gsap-key-btn w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-full bg-white/88 hover:bg-white border border-violet-200 hover:border-violet-400 text-xl font-semibold text-violet-950 flex items-center justify-center transition-colors cursor-pointer shadow-[0_6px_18px_rgba(109,40,217,0.12)] backdrop-blur-md"
            >
              {num}
            </motion.button>
          ))}

          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            onClick={unlockWithCelebration}
            title="Unlock with Heartbeat"
            className="gsap-key-btn w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-full bg-gradient-to-br from-violet-500 to-purple-500 hover:from-violet-400 hover:to-purple-400 border border-white/80 text-white flex items-center justify-center cursor-pointer shadow-[0_6px_20px_rgba(139,92,246,0.35)]"
          >
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.07, y: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleKeyPress(0)}
            className="gsap-key-btn w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-full bg-white/88 hover:bg-white border border-violet-200 hover:border-violet-400 text-xl font-semibold text-violet-950 flex items-center justify-center transition-colors cursor-pointer shadow-[0_6px_18px_rgba(109,40,217,0.12)] backdrop-blur-md"
          >
            0
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleDelete}
            disabled={pin.length === 0}
            className="gsap-key-btn w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-full bg-white/60 hover:bg-white/90 border border-violet-200 text-violet-700/80 flex items-center justify-center disabled:opacity-30 cursor-pointer"
          >
            <Delete className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      {/* Hint */}
      <div className="relative z-10 mt-2 text-center">
        {hintVisible ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-violet-950 bg-white/92 border border-violet-300 px-4 py-2 rounded-full inline-flex items-center gap-1.5 shadow-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>
              Passcode: <strong className="font-clinical-mono text-violet-600">{secretPin}</strong> or tap the pink heartbeat key
            </span>
          </motion.div>
        ) : (
          <button
            onClick={() => setHintVisible(true)}
            className="text-xs text-violet-800/75 hover:text-violet-950 underline underline-offset-4 cursor-pointer font-medium"
          >
            Need a quick hint?
          </button>
        )}
      </div>
    </div>
  );
};

export default PasscodeScreen;
