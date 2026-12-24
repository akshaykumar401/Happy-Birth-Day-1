import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import {
  Star,
  Stethoscope,
  TreePine,
  HeartPulse,
  Snowflake,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchMiniSparkle } from '../utils/celebrationEffects';
import {
  createPinkChristmasTree3D,
  createGiftBox3D,
  createSnowParticleSystem,
} from '../utils/customThreeModels';
import ThreeStage from './ThreeStage';

const OrnamentIcon = ({ kind, className = 'w-4 h-4' }) => {
  switch (kind) {
    case 'star':
      return <Star className={className} />;
    case 'stethoscope':
      return <Stethoscope className={className} />;
    case 'pine':
      return <TreePine className={className} />;
    case 'heartpulse':
      return <HeartPulse className={className} />;
    default:
      return <Snowflake className={className} />;
  }
};

const HeartTreeWish = ({ onNext, partnerName = 'Shalini Pandey', treeData }) => {
  const ornaments = useMemo(() => treeData?.ornaments || [], [treeData?.ornaments]);
  const [litIds, setLitIds] = useState(() => new Set([ornaments[0]?.id || 1]));
  const [activeOrnament, setActiveOrnament] = useState(ornaments[0] || null);
  const containerRef = useRef(null);
  const ornamentMeshesRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-tree-header',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'all' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const setup3D = useCallback(
    ({ scene, THREE, perf }) => {
      const tree = createPinkChristmasTree3D(1.0);
      tree.position.y = -0.1;
      scene.add(tree);

      // Cute mini 3D gift boxes under the pink tree
      const g1 = createGiftBox3D({ boxColor: 0x10b981, ribbonColor: 0xfde68a, size: 0.52 });
      g1.position.set(-0.95, 0.14, 0.75);
      g1.rotation.y = 0.4;
      const g2 = createGiftBox3D({ boxColor: 0xf43f5e, ribbonColor: 0xffffff, size: 0.44 });
      g2.position.set(0.95, 0.14, 0.68);
      g2.rotation.y = -0.5;
      scene.add(g1, g2);

      // 5 Floating Interactive 3D Glowing Ornament Spheres orbiting the tree
      const meshes = ornaments.map((orn, idx) => {
        const angle = (idx / Math.max(1, ornaments.length)) * Math.PI * 2;
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 24, 24),
          new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(orn.color),
            emissive: new THREE.Color(orn.color),
            emissiveIntensity: idx === 0 ? 0.9 : 0.25,
            roughness: 0.14,
            metalness: 0.55,
            clearcoat: 1.0,
          })
        );
        sphere.userData = { orn, angle, radius: 1.72, y: 1.25 + (idx % 3) * 0.45 };
        scene.add(sphere);
        return sphere;
      });
      ornamentMeshesRef.current = meshes;

      // Ambient falling snow inside 3D tree view (adaptive count)
      const snow = createSnowParticleSystem(perf?.treeSnow3D || 120);
      scene.add(snow);

      const { bulbs, star } = tree.userData;

      return (t, dt) => {
        star.rotation.y = t * 1.1;
        bulbs.forEach((b) => {
          b.material.emissiveIntensity = 0.8 + Math.sin(t * 3.5 + b.userData.phase) * 0.6;
        });

        meshes.forEach((m, i) => {
          const a = m.userData.angle + t * 0.35;
          m.position.set(
            Math.cos(a) * m.userData.radius,
            m.userData.y + Math.sin(t * 2 + i) * 0.1,
            Math.sin(a) * m.userData.radius
          );
          m.rotation.y = t;
        });

        const pos = snow.geometry.getAttribute('position');
        const { speeds, count } = snow.userData;
        for (let i = 0; i < count; i++) {
          let y = pos.getY(i) - dt * speeds[i] * 0.8;
          if (y < -0.5) y = 6.5;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
      };
    },
    [ornaments]
  );

  const handleOrnamentClick = (orn, e) => {
    audio.playTap();
    setLitIds((prev) => new Set([...prev, orn.id]));
    setActiveOrnament(orn);

    // Light up the corresponding 3D ornament sphere!
    ornamentMeshesRef.current.forEach((m) => {
      if (m.userData.orn?.id === orn.id) {
        gsap.fromTo(m.scale, { x: 1, y: 1, z: 1 }, { x: 1.45, y: 1.45, z: 1.45, duration: 0.25, yoyo: true, repeat: 1 });
        m.material.emissiveIntensity = 1.25;
      }
    });

    if (e) {
      launchMiniSparkle(e.clientX / window.innerWidth, e.clientY / window.innerHeight, [
        orn.color,
        '#fde68a',
        '#ffffff',
      ]);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-4 text-center select-none"
    >
      <div className="absolute w-[620px] h-[620px] rounded-full bg-radial from-violet-300/25 via-emerald-100/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="gsap-tree-header relative z-10 flex flex-col items-center mb-1 max-w-xl">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/85 border border-violet-300/80 text-emerald-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <TreePine className="w-3.5 h-3.5 text-emerald-500" />
          <span>{treeData?.badge || '3D Frosted Pink Christmas Tree'}</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          Merry Christmas,{' '}
          <span className="font-script-romantic text-4xl sm:text-6xl text-violet-600 text-glow-rose font-bold">
            {partnerName}
          </span>
        </h2>

        <p className="text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-md">
          {treeData?.subtitle}
        </p>
      </div>

      {/* REAL 3D Frosted Pink Christmas Tree Stage */}
      <div className="relative z-10 w-full max-w-md h-80 sm:h-96 my-1">
        <ThreeStage
          className="w-full h-full"
          cameraPos={[0, 2.35, 6.4]}
          cameraTarget={[0, 1.55, 0]}
          fov={42}
          autoRotate
          autoRotateSpeed={0.9}
          enableZoom
          cursorLabel="Orbit Tree"
          onSetup={setup3D}
        />
      </div>

      {/* Interactive Blessing Ornament Selector Pills */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 my-2 max-w-xl">
        {ornaments.map((orn) => {
          const isLit = litIds.has(orn.id);
          const isSelected = activeOrnament?.id === orn.id;
          return (
            <motion.button
              key={orn.id}
              whileHover={{ scale: 1.07, y: -2 }}
              whileTap={{ scale: 0.94 }}
              onClick={(e) => handleOrnamentClick(orn, e)}
              className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-semibold border-2 cursor-pointer transition-all ${
                isSelected
                  ? 'text-white border-white shadow-[0_0_18px_rgba(139,92,246,0.45)]'
                  : isLit
                  ? 'bg-white border-violet-300 text-violet-900'
                  : 'bg-white/80 border-violet-200 text-violet-700'
              }`}
              style={isSelected ? { backgroundColor: orn.color } : undefined}
            >
              <OrnamentIcon kind={orn.kind} className="w-3.5 h-3.5" />
              <span>{orn.title}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Active Ornament Note */}
      <AnimatePresence mode="wait">
        {activeOrnament && (
          <motion.div
            key={activeOrnament.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.28 }}
            className="relative z-10 w-full max-w-lg my-2 px-5 py-4 rounded-3xl glass-clinical flex items-center gap-3.5 text-left"
          >
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
              style={{ backgroundColor: activeOrnament.color }}
            >
              <OrnamentIcon kind={activeOrnament.kind} className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-clinical-mono uppercase tracking-wider font-bold text-violet-600">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>{activeOrnament.title} • {litIds.size}/{ornaments.length} Lit</span>
              </div>
              <p className="font-handwriting-cute text-xl sm:text-2xl text-violet-950 font-semibold leading-snug">
                {activeOrnament.text}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="relative z-10 mt-3 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.32)] cursor-pointer"
      >
        <span>{treeData?.buttonText || 'Trace My Guiding Constellation'}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default HeartTreeWish;
