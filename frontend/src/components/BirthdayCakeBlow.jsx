import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Wind, Mic, Flame, Sparkles, ArrowRight, Snowflake, CakeSlice } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchPinkChristmasBurst, launchSideSalvo } from '../utils/celebrationEffects';
import { createBirthdayCake3D } from '../utils/customThreeModels';
import ThreeStage from './ThreeStage';

const BirthdayCakeBlow = ({ onNext, partnerName = 'Shalini Pandey', cakeData }) => {
  const [candlesLit, setCandlesLit] = useState(true);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [sliceCut, setSliceCut] = useState(false);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const micStreamRef = useRef(null);
  const cakeRef = useRef(null);
  const litRef = useRef(true);
  const sliceRef = useRef(false);

  useEffect(() => {
    litRef.current = candlesLit;
  }, [candlesLit]);

  useEffect(() => {
    sliceRef.current = sliceCut;
    if (cakeRef.current?.userData?.sliceGroup) {
      const sg = cakeRef.current.userData.sliceGroup;
      sg.visible = sliceCut;
      if (sliceCut) {
        gsap.fromTo(sg.position, { x: 0.7, y: 1.0 }, { x: 1.95, y: 1.35, duration: 0.65, ease: 'back.out(1.6)' });
      }
    }
  }, [sliceCut]);

  const stopMicListening = () => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setIsListeningMic(false);
  };

  const handleBlowCandles = useCallback(() => {
    if (!litRef.current) return;
    litRef.current = false;
    setCandlesLit(false);
    audio.playCandleBlow();
    stopMicListening();

    if (cakeRef.current?.userData?.smokes) {
      cakeRef.current.userData.smokes.forEach((s) => {
        s.material.opacity = 0.8;
        gsap.fromTo(
          s.position,
          { y: s.position.y },
          { y: s.position.y + 0.75, duration: 1.5, ease: 'power1.out' }
        );
        gsap.to(s.material, { opacity: 0, duration: 1.5, ease: 'power1.out' });
      });
    }

    setTimeout(() => {
      launchPinkChristmasBurst({ particleCount: 130, spread: 108, origin: { x: 0.5, y: 0.54 } });
      setTimeout(() => launchSideSalvo(), 260);
    }, 180);
  }, []);

  const setup3D = useCallback(({ scene }) => {
    const cake = createBirthdayCake3D(1.0);
    cake.position.y = -0.5;
    scene.add(cake);
    cakeRef.current = cake;

    const { flames, sliceGroup } = cake.userData;

    return (t) => {
      flames.forEach((f, i) => {
        f.visible = litRef.current;
        if (litRef.current) {
          const flick = 1 + Math.sin(t * 14 + i * 2.1) * 0.14;
          f.scale.set(1, flick, 1);
          f.rotation.z = Math.sin(t * 11 + i) * 0.08;
        }
      });

      if (sliceRef.current) {
        sliceGroup.position.y = 1.35 + Math.sin(t * 2.2) * 0.06;
        sliceGroup.rotation.y = -0.8 + Math.sin(t * 1.1) * 0.18;
      }
    };
  }, []);

  const handleRelight = () => {
    setCandlesLit(true);
    setSliceCut(false);
    audio.playTap();
  };

  const handleCutSlice = () => {
    setSliceCut(true);
    audio.playChimeSuccess();
    launchPinkChristmasBurst({ particleCount: 75, spread: 70, origin: { x: 0.5, y: 0.62 } });
  };

  const startMicListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      setIsListeningMic(true);

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyserRef.current = analyser;

      const microphone = ctx.createMediaStreamSource(stream);
      microphone.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const checkBlow = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < 40; i++) sum += dataArray[i];
        if (sum / 40 > 62) {
          handleBlowCandles();
        } else {
          requestAnimationFrame(checkBlow);
        }
      };
      checkBlow();
    } catch {
      setIsListeningMic(false);
    }
  };

  useEffect(() => () => stopMicListening(), []);

  return (
    <div className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none overflow-hidden">
      <div className="absolute w-[600px] h-[600px] rounded-full bg-radial from-violet-300/35 via-amber-100/25 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-2 max-w-xl">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-violet-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <Snowflake className="w-3.5 h-3.5 text-sky-400" />
          <span>{cakeData?.badge || '3D Christmas Birthday Cake'}</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
        </div>

        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          Make A Wish,{' '}
          <span className="font-script-romantic text-4xl sm:text-6xl text-violet-600 text-glow-rose font-bold">
            {partnerName}
          </span>
        </h2>

        <p className="text-xs sm:text-sm text-violet-900/80 font-medium mt-1 max-w-md">
          {candlesLit ? cakeData?.makeWishPrompt : cakeData?.wishGrantedPrompt}
        </p>

        <span className="mt-1.5 px-3 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-violet-950 font-clinical-mono text-[10px] font-bold">
          {cakeData?.topperText || `For ${partnerName} • Grace & Blessings`} • Drag to Spin
        </span>
      </div>

      {/* REAL 3D 3-Tier Frosted Pink Birthday Cake */}
      <div className="relative z-10 w-full max-w-lg h-80 sm:h-96">
        <ThreeStage
          className="w-full h-full"
          cameraPos={[0, 2.3, 5.7]}
          cameraTarget={[0, 0.95, 0]}
          fov={42}
          autoRotate
          autoRotateSpeed={1.0}
          enableZoom
          cursorLabel="Orbit Cake"
          onSetup={setup3D}
        />
      </div>

      {/* Controls */}
      <div className="relative z-10 w-full max-w-md mt-2">
        {candlesLit ? (
          <div className="flex flex-col sm:flex-row gap-3">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleBlowCandles}
              className="flex-1 py-3.5 px-6 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury text-sm flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
            >
              <Wind className="w-4 h-4" />
              <span>{cakeData?.buttonBlow || 'Blow 3D Candles'}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={isListeningMic ? stopMicListening : startMicListening}
              className={`px-5 py-3.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isListeningMic
                  ? 'bg-violet-500 text-white shadow-[0_0_18px_rgba(139,92,246,0.65)] animate-pulse border border-violet-300'
                  : 'bg-white hover:bg-violet-50 text-violet-700 border-2 border-violet-300 shadow-sm'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>{isListeningMic ? 'Blow now!' : cakeData?.buttonBlowMic || 'Blow with Mic'}</span>
            </motion.button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3"
          >
            {!sliceCut && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleCutSlice}
                className="py-2.5 px-5 rounded-full bg-violet-100 hover:bg-violet-200 text-violet-800 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer border border-violet-300 shadow-sm"
              >
                <CakeSlice className="w-4 h-4" />
                <span>Slice 3D Cake for {partnerName}</span>
              </motion.button>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleRelight}
                className="py-3 px-5 rounded-full bg-white hover:bg-violet-50 border-2 border-violet-300 text-violet-700 text-xs font-serif-luxury font-semibold flex items-center gap-1.5 justify-center cursor-pointer shadow-sm"
              >
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Relight</span>
              </button>

              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  audio.playTap();
                  onNext();
                }}
                className="flex-1 py-3 px-6 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
              >
                <span>{cakeData?.buttonNext || 'Release 6 Christmas Balloons'}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default BirthdayCakeBlow;
