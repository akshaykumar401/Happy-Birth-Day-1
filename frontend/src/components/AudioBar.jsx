import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope,
  Play,
  Pause,
  SkipForward,
  Volume2,
  Volume1,
  VolumeX,
  Music,
  Snowflake,
} from 'lucide-react';
import gsap from 'gsap';
import { audio } from '../utils/audioEngine';

const AudioBar = ({ currentStep, totalSteps, partnerName = 'Divya Rani' }) => {
  const [audioState, setAudioState] = useState(() => audio.getState());
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const fileInputRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: -22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'all' }
      );
    });

    const unsubscribe = audio.subscribe((newState) => {
      setAudioState(newState);
    });

    return () => {
      unsubscribe();
      ctx.revert();
    };
  }, []);

  const handleToggle = () => audio.toggleMusic();
  const handleNextTrack = () => audio.nextTrack();
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      audio.loadCustomFile(file);
      e.target.value = '';
    }
  };
  const handleVolumeChange = (e) => audio.setVolume(parseFloat(e.target.value));

  const { isPlaying, currentTrack, volume } = audioState;

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-7 pt-3 pb-2 flex items-center justify-between pointer-events-none select-none"
    >
      {/* Left: Pink Medical & Christmas Brand Badge */}
      <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
        <motion.div
          whileHover={{ scale: 1.08, rotate: -4 }}
          className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-400 to-pink-600 border border-white/80 flex items-center justify-center text-white shadow-[0_6px_20px_rgba(236,72,153,0.35)]"
        >
          <Stethoscope className="w-5 h-5" />
          <Snowflake className="w-3 h-3 text-amber-200 absolute -top-1 -right-1 drop-shadow animate-spin-slow" />
        </motion.div>

        <div>
          <span className="font-script-romantic text-xl sm:text-3xl text-pink-700 leading-none block font-bold text-glow-rose">
            {partnerName}
          </span>
          <span className="text-[9px] sm:text-[10px] font-clinical-mono uppercase tracking-[0.18em] text-pink-900/65 flex items-center gap-1.5 -mt-0.5 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Ch {currentStep + 1}/{totalSteps} • Rx: Christmas Joy</span>
          </span>
        </div>
      </div>

      {/* Right: Pink Rose-Gold Music Player Capsule */}
      <div className="pointer-events-auto flex items-center gap-2">
        <div className="flex items-center gap-2 sm:gap-2.5 bg-white/88 hover:bg-white border border-pink-300/80 rounded-full pl-1.5 pr-2.5 sm:pr-3.5 py-1.5 shadow-[0_10px_28px_rgba(219,39,119,0.16)] backdrop-blur-xl transition-all">
          {/* Spinning Vinyl Record */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleToggle}
            className="relative cursor-pointer"
            title={isPlaying ? 'Pause Music' : 'Play Music'}
          >
            <div
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-pink-200 flex items-center justify-center shadow-md relative ${
                isPlaying ? 'animate-spin-slow shadow-[0_0_16px_rgba(236,72,153,0.4)]' : ''
              }`}
              style={{
                background: 'radial-gradient(circle, #fbcfe8 18%, #ec4899 48%, #9d174d 78%, #4a044e 100%)',
              }}
            >
              <div className="w-3 h-3 rounded-full bg-gradient-to-tr from-amber-300 to-yellow-100 border border-white flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-pink-950" />
              </div>
              <div className="absolute inset-1 rounded-full border border-white/25 pointer-events-none" />
            </div>

            {isPlaying && (
              <span className="absolute -top-1.5 -right-1 text-[10px] text-amber-500 font-bold animate-bounce pointer-events-none">
                ♪
              </span>
            )}
          </motion.button>

          {/* Track Info */}
          <button
            onClick={handleToggle}
            className="cursor-pointer select-none max-w-[96px] sm:max-w-[155px] text-left hidden sm:block"
            title="Click to Play/Pause"
          >
            <div className="text-xs font-semibold text-pink-950 truncate leading-tight">
              {currentTrack?.title || 'Winter Melody'}
            </div>
            <div className="text-[9px] text-pink-600 font-clinical-mono truncate">
              {isPlaying ? 'Playing' : 'Paused'} • {currentTrack?.tag || 'Audio'}
            </div>
          </button>

          {/* Play / Pause */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleToggle}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-pink-50 hover:bg-pink-100 text-pink-600 flex items-center justify-center transition-colors cursor-pointer"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </motion.button>

          {/* Next Track */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleNextTrack}
            className="w-7 h-7 rounded-full hover:bg-pink-100 text-pink-500 hover:text-pink-700 flex items-center justify-center transition-colors cursor-pointer"
            title="Next Track"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </motion.button>

          {/* Volume Popover */}
          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowVolumeSlider((v) => !v)}
              className="w-7 h-7 rounded-full hover:bg-pink-100 text-pink-500 hover:text-pink-700 flex items-center justify-center transition-colors cursor-pointer"
              title="Adjust Volume"
            >
              {volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : volume < 0.5 ? (
                <Volume1 className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </motion.button>

            <AnimatePresence>
              {showVolumeSlider && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 top-10 p-2.5 bg-white/95 rounded-2xl shadow-[0_12px_32px_rgba(219,39,119,0.2)] border border-pink-200 flex items-center gap-2 z-50"
                >
                  <VolumeX className="w-3 h-3 text-pink-400" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-24 accent-pink-500 cursor-pointer h-1.5 rounded-lg bg-pink-100"
                  />
                  <Volume2 className="w-3 h-3 text-pink-500" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Custom Song Upload */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => fileInputRef.current?.click()}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-pink-50 to-amber-50 hover:from-pink-100 hover:to-amber-100 text-pink-600 border border-pink-200/70 flex items-center justify-center transition-colors cursor-pointer"
            title="Upload Custom Song (MP3/WAV)"
          >
            <Music className="w-3.5 h-3.5" />
          </motion.button>

          <input
            type="file"
            ref={fileInputRef}
            accept="audio/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>
    </header>
  );
};

export default AudioBar;
