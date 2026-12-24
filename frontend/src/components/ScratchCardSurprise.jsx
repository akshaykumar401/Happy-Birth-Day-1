import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Sparkles, ArrowRight, Pill, Stethoscope } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchPinkChristmasBurst } from '../utils/celebrationEffects';
import { MedicalCrossBadge, HollySprig } from './MedicalChristmasIcons';

const ScratchCardSurprise = ({ onNext, partnerName = 'Shalini Pandey', scratchData }) => {
  const canvasRef = useRef(null);
  const [isScratchedEnough, setIsScratchedEnough] = useState(false);
  const isDrawing = useRef(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-rx-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-scratch-card',
        { scale: 0.86, y: 24, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.72, ease: 'back.out(1.5)', clearProps: 'all', delay: 0.1 }
      );
    }, containerRef);

    const canvas = canvasRef.current;
    if (!canvas) return () => ctx.revert();
    const cctx = canvas.getContext('2d');

    // Rose-Gold & Champagne Foil Gradient
    const grad = cctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#8b5cf6');
    grad.addColorStop(0.28, '#fde68a');
    grad.addColorStop(0.54, '#f59e0b');
    grad.addColorStop(0.78, '#f9a8d4');
    grad.addColorStop(1, '#d97706');

    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle frosty dots
    cctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let i = 0; i < 65; i++) {
      cctx.beginPath();
      cctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 2.5 + 0.8, 0, Math.PI * 2);
      cctx.fill();
    }

    cctx.fillStyle = '#2e1065';
    cctx.font = 'bold 17px "Playfair Display", serif';
    cctx.textAlign = 'center';
    cctx.fillText('Rx • SCRATCH TO REVEAL', canvas.width / 2, canvas.height / 2 - 8);

    cctx.font = '12px "Plus Jakarta Sans", sans-serif';
    cctx.fillStyle = '#4c1d95';
    cctx.fillText('Swipe or drag across the rose-gold foil', canvas.width / 2, canvas.height / 2 + 18);

    return () => ctx.revert();
  }, []);

  const revealPrize = () => {
    setIsScratchedEnough(true);
    audio.playChimeSuccess();
    launchPinkChristmasBurst({ particleCount: 95, spread: 88, origin: { x: 0.5, y: 0.56 } });
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const checkScratchPercentage = () => {
    if (isScratchedEnough) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imgData.data;
    let transparent = 0;
    const step = 32;
    for (let i = 3; i < pixels.length; i += step * 4) {
      if (pixels[i] === 0) transparent++;
    }
    if (transparent / (pixels.length / (step * 4)) > 0.36) {
      revealPrize();
    }
  };

  const scratch = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
    checkScratchPercentage();
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none"
    >
      <div className="absolute w-[600px] h-[600px] rounded-full bg-radial from-amber-200/30 via-violet-200/25 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="gsap-rx-header relative z-10 flex flex-col items-center mb-5 max-w-lg">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-amber-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <Stethoscope className="w-3.5 h-3.5 text-violet-500" />
          <span>{scratchData?.badge || 'Official Christmas Prescription'}</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {scratchData?.title || 'Scratch The Golden Rx Ticket'}
        </h2>
        <p className="text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          {isScratchedEnough
            ? 'Prescription verified & signed for a joyful year ahead!'
            : scratchData?.subtitle || `Prepared especially for ${partnerName}`}
        </p>
      </div>

      {/* Rx Prescription Card Frame */}
      <div className="gsap-scratch-card relative z-10 w-[330px] sm:w-[430px] h-[250px] sm:h-[260px] rounded-3xl overflow-hidden shadow-[0_22px_50px_rgba(109,40,217,0.2)] border-2 border-amber-300 bg-gradient-to-br from-white via-[#f8f4ff] to-[#ede9fe] flex flex-col items-center justify-center p-5">
        <HollySprig className="w-11 h-6 absolute top-2.5 right-3 pointer-events-none z-10" />
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <MedicalCrossBadge size={24} />
          <span className="font-serif-luxury font-bold text-lg text-violet-600 leading-none">Rx</span>
        </div>

        {/* UNDERNEATH REVEALED PRESCRIPTION */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-8 pb-4 text-center">
          <span className="inline-flex items-center gap-1 text-[10px] font-clinical-mono uppercase tracking-[0.18em] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold">
            <Pill className="w-3 h-3" />
            <span>{scratchData?.couponTag}</span>
          </span>
          <h3 className="font-serif-luxury text-xl sm:text-2xl text-violet-950 font-bold mt-2">
            {scratchData?.couponTitle}
          </h3>
          <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-900 font-semibold mt-1 leading-snug">
            {scratchData?.couponMessage}
          </p>
          <span className="mt-2 text-[11px] font-serif-luxury italic text-violet-600 font-semibold">
            {scratchData?.couponFooter}
          </span>
        </div>

        {/* Foil Scratch Layer */}
        <canvas
          ref={canvasRef}
          width={430}
          height={260}
          onMouseDown={(e) => {
            isDrawing.current = true;
            scratch(e.clientX, e.clientY);
          }}
          onMouseMove={(e) => {
            if (!isDrawing.current) return;
            scratch(e.clientX, e.clientY);
          }}
          onMouseUp={() => {
            isDrawing.current = false;
          }}
          onMouseLeave={() => {
            isDrawing.current = false;
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) scratch(e.touches[0].clientX, e.touches[0].clientY);
          }}
          className={`absolute inset-0 w-full h-full cursor-crosshair transition-opacity duration-700 z-20 ${
            isScratchedEnough ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />
      </div>

      {/* Instant reveal or status */}
      {!isScratchedEnough ? (
        <button
          onClick={revealPrize}
          className="relative z-10 text-xs text-violet-700/80 hover:text-violet-950 underline underline-offset-4 mt-3 cursor-pointer font-medium transition-colors"
        >
          Reveal prescription instantly
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 text-xs text-emerald-700 mt-3 font-clinical-mono font-bold flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Dispensed & Sealed for {partnerName}</span>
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
        className="relative z-10 mt-5 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
      >
        <span>{scratchData?.buttonNext || 'Open Gratitude & Blessing Letter'}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default ScratchCardSurprise;
