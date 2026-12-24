import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Zap, Sparkles } from 'lucide-react';
import CustomCursor from './components/CustomCursor';
import BackgroundAmbiance from './components/BackgroundAmbiance';
import AudioBar from './components/AudioBar';
import ChapterLoader from './components/ChapterLoader';
import PasscodeScreen from './components/PasscodeScreen';
import { birthdayData } from './data';
import { detectDeviceTier, saveLitePreference } from './utils/deviceTier';

// Lazy-load every chapter after Passcode so initial mobile load is lightning fast
const GiftBoxSurprise = lazy(() => import('./components/GiftBoxSurprise'));
const Christmas3DWonderland = lazy(() => import('./components/Christmas3DWonderland'));
const HeartTreeWish = lazy(() => import('./components/HeartTreeWish'));
const MentorshipConstellation = lazy(() => import('./components/MentorshipConstellation'));
const MilestoneOfLove = lazy(() => import('./components/MilestoneOfLove'));
const ChristmasSnowGlobe = lazy(() => import('./components/ChristmasSnowGlobe'));
const BirthdayCakeBlow = lazy(() => import('./components/BirthdayCakeBlow'));
const BalloonPopWishes = lazy(() => import('./components/BalloonPopWishes'));
const HolidayPromisesCards = lazy(() => import('./components/HolidayPromisesCards'));
const MemoryLanePolaroids = lazy(() => import('./components/MemoryLanePolaroids'));
const ScratchCardSurprise = lazy(() => import('./components/ScratchCardSurprise'));
const PrescriptionPadBuilder = lazy(() => import('./components/PrescriptionPadBuilder'));
const LoveLetterModal = lazy(() => import('./components/LoveLetterModal'));
const VideoReelMoments = lazy(() => import('./components/VideoReelMoments'));
const GrandFinaleCelebration = lazy(() => import('./components/GrandFinaleCelebration'));

const TOTAL_STEPS = 16;

const chapterTitles = [
  'Heartbeat Key',
  'Christmas Gift',
  '3D Wonderland',
  'Pink Christmas Tree',
  'Guiding Compass',
  'Pillars of Grace',
  'Snow Globe Wishes',
  'Make A Wish',
  'Blessing Balloons',
  'Advent Blessings',
  'Gallery & Memories',
  'Golden Rx Ticket',
  'Holiday Care Rx',
  'Sincere Letter',
  'Photo Story',
  'Grand Finale',
];

const App = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [liteMode, setLiteMode] = useState(() => detectDeviceTier() === 'low');

  const partnerName = birthdayData.partnerName || 'Shalini Pandey';
  const secretPin = birthdayData.secretPin || '10102026';
  const senderName = birthdayData.senderName || 'With Sincere Respect & Gratitude';

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const toggleLiteMode = () => {
    setLiteMode((prev) => {
      const next = !prev;
      saveLitePreference(next);
      return next;
    });
  };

  const nextStep = useCallback(() => {
    setDirection(1);
    setCurrentStep((prev) => Math.min(TOTAL_STEPS - 1, prev + 1));
    scrollToTop();
  }, []);

  const prevStep = useCallback(() => {
    setDirection(-1);
    setCurrentStep((prev) => Math.max(0, prev - 1));
    scrollToTop();
  }, []);

  const jumpToStep = useCallback((step) => {
    setCurrentStep((prev) => {
      setDirection(step >= prev ? 1 : -1);
      return step;
    });
    scrollToTop();
  }, []);

  const restartJourney = useCallback(() => {
    setDirection(-1);
    setCurrentStep(0);
    scrollToTop();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (currentStep === 0) return;
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight' && currentStep < TOTAL_STEPS - 1) nextStep();
      if (e.key === 'ArrowLeft' && currentStep > 0) prevStep();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentStep, nextStep, prevStep]);

  const progressPct = ((currentStep + 1) / TOTAL_STEPS) * 100;

  const renderChapter = () => {
    switch (currentStep) {
      case 0:
        return (
          <PasscodeScreen
            onUnlock={nextStep}
            partnerName={partnerName}
            secretPin={secretPin}
          />
        );
      case 1:
        return (
          <GiftBoxSurprise
            onNext={nextStep}
            partnerName={partnerName}
            giftData={birthdayData.gift}
          />
        );
      case 2:
        return (
          <Christmas3DWonderland
            onNext={nextStep}
            partnerName={partnerName}
            wonderlandData={birthdayData.wonderland}
          />
        );
      case 3:
        return (
          <HeartTreeWish
            onNext={nextStep}
            partnerName={partnerName}
            treeData={birthdayData.tree}
          />
        );
      case 4:
        return (
          <MentorshipConstellation
            onNext={nextStep}
            partnerName={partnerName}
            constellationData={birthdayData.constellation}
          />
        );
      case 5:
        return (
          <MilestoneOfLove
            onNext={nextStep}
            partnerName={partnerName}
            milestoneData={birthdayData.milestones}
          />
        );
      case 6:
        return (
          <ChristmasSnowGlobe
            onNext={nextStep}
            partnerName={partnerName}
            snowGlobeData={birthdayData.snowGlobe}
          />
        );
      case 7:
        return (
          <BirthdayCakeBlow
            onNext={nextStep}
            partnerName={partnerName}
            cakeData={birthdayData.cake}
          />
        );
      case 8:
        return (
          <BalloonPopWishes
            onNext={nextStep}
            partnerName={partnerName}
            balloonWishes={birthdayData.balloonWishes}
          />
        );
      case 9:
        return (
          <HolidayPromisesCards
            onNext={nextStep}
            adventData={birthdayData.adventCards}
          />
        );
      case 10:
        return (
          <MemoryLanePolaroids
            onNext={nextStep}
            partnerName={partnerName}
            memoriesData={birthdayData.memories}
            togetherData={birthdayData.togetherMemories}
          />
        );
      case 11:
        return (
          <ScratchCardSurprise
            onNext={nextStep}
            partnerName={partnerName}
            scratchData={birthdayData.scratchCard}
          />
        );
      case 12:
        return (
          <PrescriptionPadBuilder
            onNext={nextStep}
            partnerName={partnerName}
            careRxData={birthdayData.careRx}
          />
        );
      case 13:
        return (
          <LoveLetterModal
            onNext={nextStep}
            partnerName={partnerName}
            senderName={senderName}
            letterData={birthdayData.loveLetter}
          />
        );
      case 14:
        return (
          <VideoReelMoments
            onNext={nextStep}
            partnerName={partnerName}
            soloPhotos={birthdayData.memories.filter((m) => m.img.startsWith('/PA'))}
            togetherPhotos={birthdayData.togetherMemories.filter((m) => m.img.startsWith('/PA'))}
            showcaseData={birthdayData.storyShowcase}
          />
        );
      default:
        return (
          <GrandFinaleCelebration
            onRestart={restartJourney}
            partnerName={partnerName}
            senderName={senderName}
            finaleData={birthdayData.finale}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion={liteMode ? 'always' : 'user'}>
      <div className={`min-h-screen relative bg-[#f8f4ff] text-[#2e1065] selection:bg-violet-400 selection:text-white flex flex-col justify-between overflow-x-hidden ${liteMode ? 'lite-mode' : ''}`}>
        {/* Custom Pink Rose-Gold Winter Cursor (Desktop) */}
        {!liteMode && <CustomCursor />}

        {/* Luminous Top Journey Progress Bar */}
        <div className="fixed top-0 left-0 right-0 h-1 z-50 bg-violet-200/40 pointer-events-none">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-500 via-amber-400 to-emerald-400 shadow-[0_0_10px_rgba(139,92,246,0.7)]"
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 24 }}
          />
        </div>

        {/* Optimized Frosted Pink Winter Snowfall & Fairy Lights */}
        <BackgroundAmbiance liteMode={liteMode} />

        {/* Header with Medical Stethoscope Emblem & Pink Vinyl Audio Capsule */}
        <AudioBar
          currentStep={currentStep}
          totalSteps={TOTAL_STEPS}
          partnerName={partnerName}
        />

        {/* Floating Side Prev/Next Quick Navigation (Desktop) */}
        {currentStep > 0 && (
          <motion.button
            whileHover={{ scale: 1.1, x: -2 }}
            whileTap={{ scale: 0.92 }}
            onClick={prevStep}
            data-cursor="Prev"
            aria-label="Previous chapter"
            className="hidden md:flex fixed left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/88 hover:bg-white border border-violet-300/80 text-violet-600 items-center justify-center shadow-[0_8px_22px_rgba(109,40,217,0.14)] backdrop-blur-md cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>
        )}

        {currentStep > 0 && currentStep < TOTAL_STEPS - 1 && (
          <motion.button
            whileHover={{ scale: 1.1, x: 2 }}
            whileTap={{ scale: 0.92 }}
            onClick={nextStep}
            data-cursor="Next"
            aria-label="Next chapter"
            className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/88 hover:bg-white border border-violet-300/80 text-violet-600 items-center justify-center shadow-[0_8px_22px_rgba(109,40,217,0.14)] backdrop-blur-md cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        )}

        {/* Directional Animated Main Chapter Stage with Lazy Suspense */}
        <main className="relative z-10 pt-20 pb-16 flex-1 flex flex-col items-center justify-center w-full max-w-5xl mx-auto px-4">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              initial={liteMode ? { opacity: 0 } : { opacity: 0, x: direction * 34, scale: 0.98 }}
              animate={liteMode ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
              exit={liteMode ? { opacity: 0 } : { opacity: 0, x: direction * -34, scale: 0.98 }}
              transition={{ duration: liteMode ? 0.18 : 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex flex-col items-center justify-center"
            >
              <Suspense fallback={<ChapterLoader label={`Loading ${chapterTitles[currentStep]}...`} />}>
                {renderChapter()}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Constellation Progress Ribbon + Lite/Rich Toggle */}
        <footer className="relative z-20 pb-5 flex flex-col items-center gap-1.5 pointer-events-auto px-3">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <div className="flex items-center gap-1 sm:gap-1.5 px-3.5 py-2 rounded-full bg-white/88 backdrop-blur-md border border-violet-300/90 shadow-[0_8px_24px_rgba(109,40,217,0.14)] max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden">
              {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
                const isActive = currentStep === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => jumpToStep(idx)}
                    data-cursor={`${idx + 1}`}
                    className="relative h-4 flex items-center justify-center cursor-pointer px-0.5 group shrink-0"
                    title={`Chapter ${idx + 1}: ${chapterTitles[idx]}`}
                    aria-label={`Go to chapter ${idx + 1}: ${chapterTitles[idx]}`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="activeChapterPill"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="w-6 h-2.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-400 to-amber-400 shadow-[0_0_12px_rgba(139,92,246,0.65)] block"
                      />
                    ) : (
                      <span
                        className={`w-2 h-2 rounded-full transition-colors block ${
                          idx < currentStep ? 'bg-violet-400/80' : 'bg-violet-200 group-hover:bg-violet-400'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={toggleLiteMode}
              data-cursor="Mode"
              title="Switch between Rich visual effects and low-end Lite mode"
              className={`px-3 py-1.5 rounded-full text-[10px] font-clinical-mono font-bold uppercase tracking-wider border flex items-center gap-1 cursor-pointer shadow-sm transition-colors ${
                liteMode
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-white/88 border-violet-300 text-violet-700 hover:bg-white'
              }`}
            >
              {liteMode ? <Zap className="w-3 h-3" /> : <Sparkles className="w-3 h-3 text-amber-500" />}
              <span>{liteMode ? 'Lite' : 'Rich'}</span>
            </button>
          </div>

          <span className="text-[10px] font-clinical-mono uppercase tracking-[0.2em] text-violet-900/75 font-semibold">
            {currentStep + 1}/{TOTAL_STEPS} • {chapterTitles[currentStep]}
          </span>
        </footer>
      </div>
    </MotionConfig>
  );
};

export default App;
