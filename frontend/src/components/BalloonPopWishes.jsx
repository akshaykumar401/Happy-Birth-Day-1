import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ArrowRight, HeartPulse, ScrollText } from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchMiniSparkle, launchPinkChristmasBurst } from '../utils/celebrationEffects';
import { createBalloon3D } from '../utils/customThreeModels';
import ThreeStage from './ThreeStage';

const BalloonPopWishes = ({ onNext, partnerName = 'Shalini Pandey', balloonWishes = [] }) => {
  const [revealedIds, setRevealedIds] = useState(new Set());
  const [revealedList, setRevealedList] = useState([]);
  const [activeWish, setActiveWish] = useState(null);
  const balloonGroupsRef = useRef({});
  const releasedRef = useRef(new Set());

  const releaseBalloon = useCallback(
    (balloon, clientX = window.innerWidth / 2, clientY = window.innerHeight * 0.4) => {
      if (!balloon) return;
      if (releasedRef.current.has(balloon.id)) {
        setActiveWish(balloon);
        return;
      }

      releasedRef.current.add(balloon.id);
      audio.playBalloonPop();

      const grp = balloonGroupsRef.current[balloon.id];
      const isFly = balloon.id % 2 === 1;

      if (grp) {
        if (isFly) {
          gsap.to(grp.position, { y: 7.5, duration: 1.65, ease: 'power2.in' });
          gsap.to(grp.rotation, { z: 0.45, duration: 1.4 });
        } else {
          gsap.to(grp.scale, {
            x: 1.4,
            y: 1.4,
            z: 1.4,
            duration: 0.14,
            onComplete: () => {
              gsap.to(grp.scale, { x: 0, y: 0, z: 0, duration: 0.16, ease: 'power2.in' });
            },
          });
        }
      }

      const x = clientX / window.innerWidth;
      const y = clientY / window.innerHeight;
      if (isFly) {
        launchMiniSparkle(x, Math.max(0.12, y - 0.05), [balloon.color, '#ffffff', '#fde68a']);
      } else {
        launchPinkChristmasBurst({ particleCount: 55, spread: 85, origin: { x, y }, includeSnow: false });
      }

      const nextSet = new Set(releasedRef.current);
      setRevealedIds(nextSet);
      setActiveWish(balloon);
      setRevealedList((prev) => (prev.some((i) => i.id === balloon.id) ? prev : [...prev, balloon]));

      if (nextSet.size === balloonWishes.length) {
        setTimeout(() => {
          launchPinkChristmasBurst({ particleCount: 120, spread: 105, origin: { x: 0.5, y: 0.48 } });
        }, 420);
      }
    },
    [balloonWishes.length]
  );

  const setup3D = useCallback(
    ({ scene, camera, THREE }) => {
      const map = {};
      const pickables = [];

      balloonWishes.forEach((b, idx) => {
        const grp = createBalloon3D(b.color, 0.92);
        const spreadX = (idx - (balloonWishes.length - 1) / 2) * 1.18;
        const baseY = 0.55 + (idx % 2 === 0 ? 0.35 : -0.15);
        const baseZ = Math.cos(idx * 1.1) * 0.45;
        grp.position.set(spreadX, baseY, baseZ);
        grp.userData = { balloon: b, baseY, phase: idx * 0.9 };
        scene.add(grp);
        map[b.id] = grp;

        grp.traverse((child) => {
          if (child.isMesh) {
            child.userData.balloonId = b.id;
            pickables.push(child);
          }
        });
      });

      balloonGroupsRef.current = map;
      const raycaster = new THREE.Raycaster();

      return {
        onTick: (t) => {
          balloonWishes.forEach((b) => {
            const grp = map[b.id];
            if (!grp || releasedRef.current.has(b.id)) return;
            grp.position.y = grp.userData.baseY + Math.sin(t * 1.8 + grp.userData.phase) * 0.14;
            grp.rotation.z = Math.sin(t * 1.3 + grp.userData.phase) * 0.08;
            grp.rotation.y = Math.cos(t * 0.9 + grp.userData.phase) * 0.25;
          });
        },
        onPointerDown: ({ ndcX, ndcY, clientX, clientY }) => {
          raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
          const hits = raycaster.intersectObjects(pickables, false);
          if (hits.length > 0) {
            const bId = hits[0].object.userData.balloonId;
            const found = balloonWishes.find((item) => item.id === bId);
            if (found) releaseBalloon(found, clientX, clientY);
          }
        },
      };
    },
    [balloonWishes, releaseBalloon]
  );

  const handleReleaseAll = () => {
    audio.playChimeSuccess();
    balloonWishes.forEach((b, i) => {
      setTimeout(() => releaseBalloon(b), i * 110);
    });
  };

  const allRevealed = balloonWishes.length > 0 && revealedIds.size === balloonWishes.length;

  return (
    <div className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none overflow-hidden">
      <div className="absolute w-[600px] h-[600px] rounded-full bg-radial from-violet-300/25 via-amber-100/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-2 max-w-xl">
        <span className="font-clinical-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-violet-700 font-bold mb-1">
          3D Interactive Holiday Balloons
        </span>
        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          6 Blessings for My Guide
        </h2>
        <p className="text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          Tap directly on any 3D glossy balloon (or pill below) — odd balloons fly skyward, even balloons burst with glitter!
        </p>
        <div className="mt-2 text-xs font-clinical-mono text-violet-700 font-bold bg-white/88 border border-violet-300 px-3.5 py-0.5 rounded-full shadow-sm">
          Released: {revealedIds.size} / {balloonWishes.length}
        </div>
      </div>

      {/* REAL 3D Glossy Balloons Stage */}
      <div className="relative z-10 w-full max-w-3xl h-72 sm:h-80">
        <ThreeStage
          className="w-full h-full"
          cameraPos={[0, 0.75, 6.2]}
          cameraTarget={[0, 0.45, 0]}
          fov={44}
          autoRotate={false}
          enableRotate={false}
          cursorLabel="Pop 3D"
          onSetup={setup3D}
        />
      </div>

      {/* Accessible Clickable Pills */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 my-1">
        {balloonWishes.map((b) => {
          const done = revealedIds.has(b.id);
          return (
            <motion.button
              key={b.id}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={(e) => releaseBalloon(b, e.clientX, e.clientY)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-all ${
                done
                  ? 'bg-white border-violet-300 text-violet-800'
                  : 'text-white border-white shadow-sm'
              }`}
              style={!done ? { backgroundColor: b.color } : undefined}
            >
              #{b.id} {b.label} {done ? '✓' : b.id % 2 === 1 ? '↑' : '✦'}
            </motion.button>
          );
        })}
      </div>

      {/* Spotlight Wish */}
      <AnimatePresence mode="wait">
        {activeWish && (
          <motion.div
            key={activeWish.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="relative z-10 w-full max-w-lg my-3"
          >
            <div className="w-full glass-clinical rounded-3xl p-5 flex items-center gap-4 text-left">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
                style={{ backgroundColor: activeWish.color }}
              >
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-clinical-mono text-violet-600 font-bold block">
                  Blessing #{activeWish.id} • {activeWish.label || partnerName}
                </span>
                <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-950 font-semibold leading-snug">
                  &ldquo;{activeWish.message}&rdquo;
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collected List */}
      {revealedList.length > 0 && (
        <div className="relative z-10 w-full max-w-2xl my-2 glass-blush rounded-3xl p-4 sm:p-5 text-left">
          <div className="flex items-center gap-2 mb-2 text-violet-950 font-serif-luxury font-bold">
            <ScrollText className="w-4 h-4 text-violet-600" />
            <span>Collected Wishes ({revealedList.length}/{balloonWishes.length})</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {revealedList.map((b) => (
              <div
                key={b.id}
                onClick={() => setActiveWish(b)}
                className="p-2.5 rounded-xl bg-white border border-violet-200 text-xs text-violet-950 cursor-pointer hover:border-violet-400"
              >
                <strong className="font-clinical-mono text-violet-600">#{b.id} {b.label}:</strong> {b.message}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next / Release All */}
      <div className="relative z-10 mt-3 mb-3">
        {allRevealed ? (
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              audio.playTap();
              onNext();
            }}
            className="py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
          >
            <span>Flip 8 Advent Blessings</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <button
            onClick={handleReleaseAll}
            className="py-2.5 px-5 rounded-full bg-white/90 hover:bg-white text-xs text-violet-700 font-semibold border border-violet-300 shadow-sm cursor-pointer"
          >
            Release all 3D balloons at once
          </button>
        )}
      </div>
    </div>
  );
};

export default BalloonPopWishes;
