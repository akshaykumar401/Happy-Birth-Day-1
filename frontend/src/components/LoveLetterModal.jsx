import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Mail, ArrowRight, RotateCcw } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchMiniSparkle, launchPinkChristmasBurst } from '../utils/celebrationEffects';
import { createEnvelope3D } from '../utils/customThreeModels';
import { HollySprig, EcgPulseLine } from './MedicalChristmasIcons';
import ThreeStage from './ThreeStage';

const LoveLetterModal = ({
  onNext,
  partnerName = 'Shalini Pandey',
  senderName = 'With Endless Gratitude',
  letterData,
}) => {
  const [stage, setStage] = useState('sealed'); // 'sealed' | 'opening' | 'opened'
  const letterRef = useRef(null);
  const envRefs = useRef(null);

  const setup3D = useCallback(({ scene }) => {
    const env = createEnvelope3D(1.08);
    env.position.y = -0.15;
    scene.add(env);
    envRefs.current = env;

    return (t) => {
      env.position.y = -0.15 + Math.sin(t * 1.8) * 0.06;
    };
  }, []);

  const handleOpenEnvelope = () => {
    if (stage !== 'sealed') return;
    audio.playTap();
    setStage('opening');

    const env = envRefs.current;
    if (env) {
      const { flapPivot, letter, sealGroup } = env.userData;
      // Crack & fade 3D medical wax seal
      gsap.to(sealGroup.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.2, ease: 'power2.out' });
      gsap.to(sealGroup.position, { z: 0.9, y: 0.3, duration: 0.45, ease: 'power2.in' });
      gsap.to(sealGroup.scale, { x: 0, y: 0, z: 0, delay: 0.2, duration: 0.25 });

      // Swing hinged 3D triangular flap open backwards!
      gsap.to(flapPivot.rotation, { x: -Math.PI * 0.92, delay: 0.15, duration: 0.72, ease: 'power3.out' });

      // Slide inner 3D letter upward out of pocket
      gsap.to(letter.position, { y: 1.15, z: 0.12, delay: 0.45, duration: 0.8, ease: 'back.out(1.4)' });
    }

    launchMiniSparkle(0.5, 0.45, ['#8b5cf6', '#fde68a', '#10b981', '#ffffff']);

    setTimeout(() => {
      setStage('opened');
      audio.playChimeSuccess();
      launchPinkChristmasBurst({ particleCount: 75, spread: 80, origin: { x: 0.5, y: 0.45 } });

      setTimeout(() => {
        if (letterRef.current) {
          gsap.fromTo(
            letterRef.current.querySelectorAll('.gsap-letter-para'),
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, stagger: 0.16, duration: 0.6, ease: 'power2.out', clearProps: 'all' }
          );
          gsap.fromTo(
            letterRef.current.querySelectorAll('.gsap-letter-signoff'),
            { opacity: 0, scale: 0.94 },
            { opacity: 1, scale: 1, duration: 0.55, delay: 0.55, ease: 'back.out(1.4)', clearProps: 'all' }
          );
        }
      }, 60);
    }, 1250);
  };

  const paragraphs = letterData?.paragraphs || [];

  return (
    <div className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-3 sm:p-6 text-center select-none overflow-hidden">
      <div className="absolute w-[620px] h-[620px] rounded-full bg-radial from-violet-300/28 via-amber-100/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-3 max-w-xl">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-violet-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <Mail className="w-3.5 h-3.5 text-violet-500" />
          <span>{letterData?.badge || '3D Wax-Sealed Holiday Letter'}</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {letterData?.title || `For My Guiding Light, ${partnerName}`}
        </h2>
        <p className="text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          {stage === 'sealed'
            ? 'Drag to inspect the 3D wax-sealed envelope, then click Open Letter!'
            : 'Written with sincere gratitude for your mentorship & healing spirit.'}
        </p>
      </div>

      {/* Stage */}
      <div className="relative z-10 w-full max-w-2xl my-1 flex flex-col items-center">
        {stage !== 'opened' ? (
          <div className="flex flex-col items-center w-full">
            <div className="w-full max-w-md h-72 sm:h-80">
              <ThreeStage
                className="w-full h-full"
                cameraPos={[0.9, 0.75, 4.9]}
                cameraTarget={[0, 0.1, 0]}
                fov={42}
                autoRotate={stage === 'sealed'}
                autoRotateSpeed={0.9}
                cursorLabel="Spin 3D"
                onSetup={setup3D}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOpenEnvelope}
              disabled={stage === 'opening'}
              className="mt-2 py-3 px-7 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury font-semibold text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer disabled:opacity-75"
            >
              <Mail className="w-4 h-4 text-amber-200" />
              <span>{stage === 'opening' ? 'Opening 3D Seal...' : 'Break 3D Seal & Open Letter'}</span>
            </motion.button>
          </div>
        ) : (
          <motion.div
            ref={letterRef}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative w-full parchment-sheet rounded-3xl p-6 sm:p-10 text-violet-950 border-2 border-violet-300/90 text-left overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-violet-500 via-amber-300 to-emerald-400" />
            <HollySprig className="w-14 h-8 absolute top-4 right-5 opacity-95" />

            <div className="gsap-letter-para mb-4">
              <span className="font-script-romantic text-4xl sm:text-5xl text-violet-700 font-bold block leading-tight">
                Dear {partnerName},
              </span>
              <span className="font-clinical-mono text-[10px] sm:text-xs uppercase tracking-[0.18em] text-emerald-700 font-bold block mt-1">
                Happy Birthday &amp; Merry Christmas • IMS-BHU • Guiding Didi
              </span>
            </div>

            <div className="max-w-xs mb-4 opacity-80">
              <EcgPulseLine color="#8b5cf6" height={24} strokeWidth={2} />
            </div>

            <div className="space-y-3.5 font-handwriting-cute text-2xl sm:text-[26px] text-violet-950/95 leading-relaxed font-medium">
              {paragraphs.map((p, idx) => (
                <p key={idx} className="gsap-letter-para">
                  {p}
                </p>
              ))}
            </div>

            <div className="gsap-letter-signoff mt-7 pt-5 border-t border-violet-200 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
              <div>
                <span className="font-clinical-mono text-[10px] uppercase tracking-widest text-violet-700/75 block font-semibold">
                  {letterData?.closing || 'With sincere gratitude & Christmas cheer,'}
                </span>
                <span className="font-script-romantic text-3xl sm:text-4xl text-violet-600 block mt-0.5 font-bold">
                  {senderName}
                </span>
              </div>

              <button
                onClick={() => {
                  audio.playTap();
                  setStage('sealed');
                }}
                className="py-1.5 px-3.5 rounded-full bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-semibold border border-violet-300 shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Re-seal 3D</span>
              </button>
            </div>
          </motion.div>
        )}

        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            audio.playTap();
            onNext();
          }}
          className="mt-6 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
        >
          <span>{letterData?.buttonNext || 'Watch Living Keepsakes'}</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
};

export default LoveLetterModal;
