import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ArrowRight, Sparkles, Snowflake, Gift } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchPinkChristmasBurst, launchSideSalvo } from '../utils/celebrationEffects';
import {
  createGiftBox3D,
  createMedicalHeartCross,
  createBethlehemStar3D,
} from '../utils/customThreeModels';
import { HollySprig, MedicalCrossBadge, EcgPulseLine } from './MedicalChristmasIcons';
import ThreeStage from './ThreeStage';

const GiftBoxSurprise = ({ onNext, partnerName = 'Shalini Pandey', giftData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isOpening3D, setIsOpening3D] = useState(false);
  const containerRef = useRef(null);
  const giftRefs = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-gift-intro',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const setup3D = useCallback(({ scene, THREE }) => {
    const box = createGiftBox3D({ boxColor: 0x8b5cf6, ribbonColor: 0xfbbf24, size: 1.5 });
    box.position.y = -0.35;
    scene.add(box);

    // Floating heart + star tucked inside (emerge when opened!)
    const surpriseHeart = createMedicalHeartCross(0.7);
    surpriseHeart.position.set(0, 0.45, 0);
    surpriseHeart.scale.setScalar(0.01);
    scene.add(surpriseHeart);

    const star = createBethlehemStar3D(0.55);
    star.position.set(0, 0.75, 0);
    star.scale.setScalar(0.01);
    scene.add(star);

    // Snowy floor shadow disc
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 1.85, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0xfff8fb, roughness: 0.85 })
    );
    floor.position.y = -0.42;
    floor.receiveShadow = true;
    scene.add(floor);

    giftRefs.current = { box, surpriseHeart, star };

    return (t) => {
      box.position.y = -0.35 + Math.sin(t * 2.0) * 0.04;
      surpriseHeart.rotation.y = t * 1.1;
      star.rotation.y = -t * 1.3;
    };
  }, []);

  const handleOpenGift = () => {
    if (isOpen || isOpening3D) return;
    setIsOpening3D(true);
    audio.playChimeSuccess();

    const refs = giftRefs.current;
    if (refs) {
      // Lift the lid (children after base index 0) + pop out 3D Medical Heart & Star!
      gsap.to(refs.box.position, { y: -0.65, duration: 0.65, ease: 'power3.out' });
      gsap.to(refs.box.rotation, { y: Math.PI * 1.6, duration: 0.85, ease: 'power2.out' });
      gsap.to(refs.surpriseHeart.position, { y: 1.45, duration: 0.85, ease: 'back.out(1.7)' });
      gsap.to(refs.surpriseHeart.scale, { x: 0.85, y: 0.85, z: 0.85, duration: 0.75, ease: 'back.out(1.8)' });
      gsap.to(refs.star.position, { y: 2.25, duration: 0.9, ease: 'back.out(1.7)' });
      gsap.to(refs.star.scale, { x: 0.6, y: 0.6, z: 0.6, duration: 0.75, ease: 'back.out(1.8)' });
    }

    launchPinkChristmasBurst({ particleCount: 115, spread: 98, origin: { x: 0.5, y: 0.52 } });
    setTimeout(() => launchSideSalvo(), 260);
    audio.startRomanticBackgroundMusic();

    setTimeout(() => setIsOpen(true), 950);
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none"
    >
      <div className="absolute w-[560px] h-[560px] rounded-full bg-radial from-violet-300/30 via-amber-100/20 to-transparent blur-3xl pointer-events-none" />

      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="closed-3d-gift"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex flex-col items-center max-w-lg w-full"
          >
            <div className="gsap-gift-intro inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/88 border border-violet-300 text-violet-700 text-xs font-semibold mb-3 shadow-sm">
              <Snowflake className="w-3.5 h-3.5 text-sky-400" />
              <span>{giftData?.badge}</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </div>

            <h2 className="gsap-gift-intro text-3xl sm:text-5xl font-serif-luxury text-violet-950 mb-1.5 leading-tight font-semibold">
              For My Guiding Light,{' '}
              <span className="rose-gold-shimmer font-bold">{partnerName}</span>
            </h2>

            <p className="gsap-gift-intro text-xs sm:text-sm text-violet-900/75 mb-2 max-w-md font-medium">
              {giftData?.subtitle}
            </p>

            {/* REAL 3D Velvet Gift Box Stage */}
            <div className="w-full max-w-sm h-72 sm:h-80 relative my-1">
              <ThreeStage
                className="w-full h-full"
                cameraPos={[2.9, 2.35, 4.35]}
                cameraTarget={[0, 0.55, 0]}
                fov={42}
                autoRotate={!isOpening3D}
                autoRotateSpeed={1.6}
                cursorLabel="Spin 3D"
                onSetup={setup3D}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOpenGift}
              className="mt-2 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury font-semibold text-sm shadow-[0_10px_28px_rgba(139,92,246,0.35)] cursor-pointer"
            >
              <Gift className="w-4 h-4 text-amber-200" />
              <span>{isOpening3D ? 'Unwrapping 3D Gift...' : 'Unwrap Your 3D Christmas Gift'}</span>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="opened-card"
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="relative z-10 flex flex-col items-center max-w-xl w-full px-3"
          >
            <div className="relative mb-3 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full wax-seal flex items-center justify-center text-white shadow-xl">
                <MedicalCrossBadge size={40} />
              </div>
              <HollySprig className="w-12 h-7 absolute -bottom-2 -right-5" />
            </div>

            <span className="font-clinical-mono text-[11px] uppercase tracking-[0.22em] text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-semibold mb-2">
              Christmas Blessing Unwrapped
            </span>

            <h2 className="text-3xl sm:text-4xl font-serif-luxury text-violet-950 font-semibold leading-snug mb-3">
              {giftData?.revealedTitle}
            </h2>

            <div className="relative w-full parchment-sheet rounded-3xl p-6 sm:p-8 border-2 border-violet-200/90 text-center overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-violet-400 via-amber-300 to-emerald-400" />
              <div className="max-w-xs mx-auto mb-2">
                <EcgPulseLine color="#8b5cf6" height={28} strokeWidth={2} />
              </div>
              <p className="font-handwriting-cute text-2xl sm:text-3xl text-violet-950 leading-relaxed font-medium">
                {giftData?.revealedText}
              </p>
              <div className="mt-4 pt-3 border-t border-violet-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                <span className="font-clinical-mono uppercase tracking-wider text-emerald-700 font-semibold">
                  {giftData?.vowsTag}
                </span>
                <span className="font-script-romantic text-2xl text-violet-600 font-bold">
                  Merry Christmas
                </span>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                audio.playTap();
                onNext();
              }}
              className="mt-6 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm sm:text-base flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.35)] cursor-pointer"
            >
              <span>{giftData?.buttonText || 'Enter 3D Christmas Wonderland'}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GiftBoxSurprise;
