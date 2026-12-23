import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Smartphone,
  Film,
  ArrowRight,
  Snowflake,
} from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchMiniSparkle } from '../utils/celebrationEffects';

const VideoReelMoments = ({ onNext, partnerName = 'Divya Rani', videosData = [] }) => {
  const [moments] = useState(videosData);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [aspectMode, setAspectMode] = useState('reel');
  const [floatingSparkles, setFloatingSparkles] = useState([]);

  const containerRef = useRef(null);
  const stageCardRef = useRef(null);
  const videoRef = useRef(null);
  const sparkIdRef = useRef(0);

  const current = moments[currentIndex] || moments[0] || {};
  const isVideo = current.img?.endsWith('.mp4') || current.img?.includes('.mp4');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-cinema-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.gsap-cinema-stage',
        { scale: 0.92, opacity: 0, y: 22 },
        { scale: 1, opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.4)', clearProps: 'all', delay: 0.08 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.play().catch(() => {
        vid.muted = true;
        setIsMuted(true);
        vid.play().catch(() => {});
      });
    }
  }, [currentIndex]);

  const handleSelectMoment = (idx) => {
    audio.playTap();
    if (idx === currentIndex) return;
    setProgress(0);
    setIsPlaying(true);
    setCurrentIndex(idx);
    if (stageCardRef.current) {
      gsap.fromTo(
        stageCardRef.current,
        { opacity: 0.72, scale: 0.97 },
        { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out', clearProps: 'all' }
      );
    }
  };

  const handleNext = () => handleSelectMoment((currentIndex + 1) % moments.length);
  const handlePrev = () => handleSelectMoment((currentIndex - 1 + moments.length) % moments.length);

  const togglePlayPause = () => {
    audio.playTap();
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e?.stopPropagation();
    audio.playTap();
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) audio.pause();
  };

  const handleTimeUpdate = () => {
    if (videoRef.current?.duration) {
      setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    if (videoRef.current?.duration) {
      videoRef.current.currentTime = pct * videoRef.current.duration;
      setProgress(pct * 100);
    }
  };

  const handleSendBlessing = (e) => {
    audio.playTap();
    sparkIdRef.current += 1;
    const id = sparkIdRef.current;
    const symbols = ['❄', '✨', '💗', '⭐', '🌟'];
    const rect = containerRef.current?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : window.innerWidth / 2;
    const y = rect ? e.clientY - rect.top : 240;

    setFloatingSparkles((prev) => [...prev.slice(-6), { id, x, y, symbol: symbols[id % symbols.length] }]);
    setTimeout(() => {
      setFloatingSparkles((prev) => prev.filter((item) => item.id !== id));
    }, 1400);

    launchMiniSparkle(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-3 sm:p-6 text-center select-none overflow-hidden"
    >
      <div className="absolute w-[640px] h-[640px] rounded-full bg-radial from-pink-300/25 via-amber-100/15 to-transparent blur-3xl pointer-events-none" />

      {floatingSparkles.map((s) => (
        <span
          key={s.id}
          className="absolute z-50 pointer-events-none text-3xl floating-petal"
          style={{ left: s.x, top: s.y }}
        >
          {s.symbol}
        </span>
      ))}

      {/* Header */}
      <div className="gsap-cinema-header relative z-10 flex flex-col items-center mb-3 max-w-lg px-2">
        <span className="font-clinical-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-pink-700 font-bold mb-1">
          Living Keepsakes • {moments.length} Winter Chapters
        </span>
        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-pink-950 font-semibold leading-tight">
          Moments in Motion
        </h2>
        <p className="text-xs sm:text-sm text-pink-900/75 font-medium mt-1 max-w-md">
          Dedicated with gratitude and Christmas blessings to <strong className="text-pink-700">{partnerName}</strong>:
        </p>

        {/* Aspect Toggle with Framer Motion layoutId */}
        <div className="relative flex items-center gap-1 mt-2.5 bg-white/90 border border-pink-300 p-1 rounded-full shadow-xs">
          {[
            { id: 'reel', label: 'Reel', Icon: Smartphone },
            { id: 'cinema', label: 'Cinema', Icon: Film },
          ].map(({ id, label, Icon }) => {
            const active = aspectMode === id;
            return (
              <button
                key={id}
                onClick={() => setAspectMode(id)}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active ? 'text-white' : 'text-pink-700 hover:text-pink-950'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="videoModePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 shadow-xs"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Video Stage */}
      <div ref={stageCardRef} className="gsap-cinema-stage relative z-10 w-full flex flex-col items-center my-1">
        <div
          className={`relative w-full rounded-3xl overflow-hidden shadow-[0_24px_55px_rgba(219,39,119,0.22)] border-2 border-pink-300 bg-black transition-all duration-300 ${
            aspectMode === 'reel'
              ? 'max-w-[340px] sm:max-w-[380px] aspect-[9/16] min-h-[480px] max-h-[72vh]'
              : 'max-w-2xl aspect-[16/10] sm:aspect-video min-h-[300px]'
          }`}
        >
          <div className="absolute inset-0 overflow-hidden cursor-pointer" onClick={togglePlayPause}>
            {isVideo ? (
              <>
                <video
                  src={current.img}
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 scale-110 pointer-events-none"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                />
                <video
                  ref={videoRef}
                  key={current.img}
                  src={current.img}
                  className="relative z-10 w-full h-full object-contain"
                  autoPlay
                  loop
                  playsInline
                  preload="metadata"
                  muted={isMuted}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={handleNext}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
              </>
            ) : (
              <img src={current.img} alt={current.title} className="w-full h-full object-cover animate-ken-burns" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/15 to-black/48 pointer-events-none z-10" />

            {!isPlaying && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 pointer-events-none">
                <div className="w-16 h-16 rounded-full bg-pink-500/85 backdrop-blur-md text-white flex items-center justify-center shadow-xl">
                  <Play className="w-7 h-7 ml-1" />
                </div>
              </div>
            )}
          </div>

          {/* Top Bar */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-30 pointer-events-auto">
            <div className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-clinical-mono uppercase tracking-wider border border-white/20 flex items-center gap-1.5">
              <Snowflake className="w-3 h-3 text-sky-300" />
              <span className="font-bold">{current.tag}</span>
              <span className="text-pink-300">
                #{currentIndex + 1}/{moments.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {isVideo && (
                <button
                  onClick={toggleMute}
                  className={`px-2.5 py-1 rounded-full backdrop-blur-md text-[11px] font-clinical-mono flex items-center gap-1 border cursor-pointer transition-all ${
                    isMuted
                      ? 'bg-black/60 text-white/90 border-white/25 hover:bg-black/80'
                      : 'bg-pink-500/90 text-white border-pink-300 shadow-[0_0_12px_rgba(236,72,153,0.6)]'
                  }`}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-pink-300" /> : <Volume2 className="w-3.5 h-3.5 text-amber-200" />}
                  <span>{isMuted ? 'Muted' : 'ON'}</span>
                </button>
              )}

              <button
                onClick={togglePlayPause}
                className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center border border-white/20 hover:bg-black/80 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>

              <button
                onClick={handleSendBlessing}
                className="w-8 h-8 rounded-full bg-pink-500 hover:bg-pink-600 text-white flex items-center justify-center shadow-md cursor-pointer border border-white/30"
                title="Send Christmas Sparkle"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Nav Arrows */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer border border-white/15"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer border border-white/15"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Bottom Quote */}
          <div className="absolute bottom-4 left-3 right-3 sm:left-4 sm:right-4 z-20 text-left text-white pointer-events-none">
            <h3 className="font-serif-luxury text-lg sm:text-xl font-bold drop-shadow-md leading-tight">
              {current.title}
            </h3>
            <p className="font-handwriting-cute text-xl sm:text-2xl text-pink-200 drop-shadow-md leading-snug mt-0.5 line-clamp-2">
              "{current.quote}"
            </p>
            <p className="text-[10px] sm:text-xs text-white/80 font-clinical-mono tracking-wide mt-0.5 line-clamp-1">
              {current.caption}
            </p>
          </div>

          {/* Progress Scrubber */}
          <div
            onClick={handleSeek}
            className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/25 hover:h-2.5 transition-all cursor-pointer z-30"
          >
            <div
              className="h-full bg-gradient-to-r from-pink-500 via-amber-300 to-emerald-400 relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white shadow" />
            </div>
          </div>
        </div>

        {/* Selector Ribbon */}
        <div className="w-full max-w-xl mt-4 px-2">
          <div className="flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap">
            {moments.map((m, idx) => (
              <motion.button
                key={m.id || idx}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => handleSelectMoment(idx)}
                className={`px-3.5 py-2 rounded-2xl cursor-pointer transition-all flex flex-col items-center border-2 min-w-[68px] ${
                  currentIndex === idx
                    ? 'bg-white border-pink-500 shadow-[0_6px_18px_rgba(236,72,153,0.28)] ring-2 ring-pink-200'
                    : 'bg-white/82 hover:bg-white border-pink-200 opacity-75 hover:opacity-100'
                }`}
              >
                <span className="text-[10px] font-clinical-mono font-bold text-pink-950">#{idx + 1}</span>
                <span className="text-[10px] font-serif-luxury text-pink-700 font-semibold whitespace-nowrap">
                  {m.tag}
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Continue to Finale */}
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            audio.playTap();
            onNext();
          }}
          className="mt-6 py-3.5 px-8 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-400 hover:to-rose-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(236,72,153,0.34)] cursor-pointer"
        >
          <span>Grand Christmas & Birthday Finale</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
};

export default VideoReelMoments;
