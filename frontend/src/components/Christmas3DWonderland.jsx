import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import {
  Box,
  Sparkles,
  Snowflake,
  RotateCw,
  ArrowRight,
  Eye,
  TreePine,
  HeartPulse,
  Gift,
} from 'lucide-react';
import { audio } from '../utils/audioEngine';
import { launchPinkChristmasBurst } from '../utils/celebrationEffects';
import {
  createSnowPedestal,
  createMedicalHeartCross,
  createPinkStethoscope,
  createBethlehemStar3D,
  createGiftBox3D,
  createMedicalCapsule3D,
  createCandyCane3D,
  createSnowParticleSystem,
  disposeObject3D,
} from '../utils/customThreeModels';
import { getPerfConfig } from '../utils/deviceTier';

import treeModelUrl from '../models/xmas_tree_-_cartoonish__stylized.glb?url';
import santaModelUrl from '../models/santa_claus.glb?url';
import ballModelUrl from '../models/christmas_ball.glb?url';

const CAMERA_PRESETS = {
  overview: {
    label: 'Overview',
    pos: [0.4, 3.8, 9.6],
    target: [0, 1.85, 0],
    icon: Eye,
  },
  tree: {
    label: 'Xmas Tree',
    pos: [-1.4, 3.4, 6.2],
    target: [-0.25, 2.25, -0.35],
    icon: TreePine,
  },
  santa: {
    label: 'Santa',
    pos: [3.1, 2.1, 4.4],
    target: [1.65, 1.05, 0.85],
    icon: Gift,
  },
  healer: {
    label: 'Healer Shrine',
    pos: [-3.4, 2.25, 4.2],
    target: [-2.0, 1.45, 0.9],
    icon: HeartPulse,
  },
};

/** Centers a loaded GLTF scene horizontally, rests bottom on y=0, and scales to targetHeight */
function normalizeGLB(root, targetHeight = 2) {
  const wrapper = new THREE.Group();
  wrapper.add(root);
  root.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxAxis = Math.max(size.y, 0.001);
  const scaleFactor = targetHeight / maxAxis;
  root.scale.multiplyScalar(scaleFactor);

  root.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(root);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  root.position.x -= scaledCenter.x;
  root.position.z -= scaledCenter.z;
  root.position.y -= scaledBox.min.y;

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return wrapper;
}

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

const Christmas3DWonderland = ({ onNext, partnerName = 'Shalini Pandey', wonderlandData }) => {
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const blizzardRef = useRef(0);
  const autoRotateRef = useRef(true);

  const [activePreset, setActivePreset] = useState('overview');
  const [autoRotate, setAutoRotate] = useState(true);
  const [blizzardActive, setBlizzardActive] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [modelsLoaded, setModelsLoaded] = useState(0);
  const [webglError] = useState(() => !detectWebGL());
  const [loadErrors, setLoadErrors] = useState([]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (webglError) return;
    const mount = mountRef.current;
    if (!mount) return;

    const perf = getPerfConfig();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: perf.enableAntialias,
        powerPreference: perf.isLowEnd ? 'low-power' : 'high-performance',
      });
    } catch {
      return;
    }

    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 460;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, perf.maxDpr));
    renderer.setSize(width, height);
    if (perf.enableShadows) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    // Scene + Subtle Royal Lavender Mist Fog
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x251347, 0.032);

    // Studio Environment Lighting (skipped on low-end to avoid PMREM stutter!)
    let pmrem = null;
    let envRT = null;
    if (perf.enableEnvMap) {
      pmrem = new THREE.PMREMGenerator(renderer);
      envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
    }

    // Camera
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.overview.pos);
    cameraRef.current = camera;

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 15;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.9;
    controls.update();
    controlsRef.current = controls;

    // Lights: Warm Champagne Key + Soft Blush Fill + Emerald Accent + Golden Rim
    scene.add(new THREE.HemisphereLight(0xffe4f0, 0x3b0f26, 0.85));

    const keyLight = new THREE.DirectionalLight(0xfff5e4, perf.enableEnvMap ? 2.3 : 2.7);
    keyLight.position.set(5, 9, 6);
    if (perf.enableShadows) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(perf.shadowSize, perf.shadowSize);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      const d = 6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const lavFill = new THREE.PointLight(0xa78bfa, 13, 16, 1.4);
    lavFill.position.set(-4.5, 3.2, 3.2);
    scene.add(lavFill);

    const goldRim = new THREE.PointLight(0xfbbf24, 11, 16, 1.4);
    goldRim.position.set(3.8, 3.8, -3.5);
    scene.add(goldRim);

    const pineLight = new THREE.PointLight(0x34d399, 7, 12, 1.5);
    pineLight.position.set(0.5, 1.8, -4.0);
    scene.add(pineLight);

    // ================= CUSTOM PROCEDURAL 3D MODELS (Instant!) =================
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Frosted Snow & Rose-Gold Pedestal
    const pedestal = createSnowPedestal();
    worldGroup.add(pedestal);

    // 2. Glowing Bethlehem Star hovering over center tree
    const northStar = createBethlehemStar3D(0.85);
    northStar.position.set(-0.2, 4.45, -0.35);
    worldGroup.add(northStar);

    // 3. Pink Medical Heart-Cross Emblem & Sculpted Pink Stethoscope ("Healer Shrine")
    const shrineGroup = new THREE.Group();
    shrineGroup.position.set(-2.05, 0, 0.9);
    const shrinePlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.72, 0.36, 32),
      new THREE.MeshPhysicalMaterial({ color: 0xfff5f9, roughness: 0.25, clearcoat: 0.7 })
    );
    shrinePlinth.position.y = 0.18;
    shrinePlinth.castShadow = true;
    shrinePlinth.receiveShadow = true;
    shrineGroup.add(shrinePlinth);

    const shrineTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.03, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.18 })
    );
    shrineTrim.rotation.x = Math.PI / 2;
    shrineTrim.position.y = 0.35;
    shrineGroup.add(shrineTrim);

    const medicalHeart = createMedicalHeartCross(0.88);
    medicalHeart.position.set(0, 1.62, 0);
    shrineGroup.add(medicalHeart);

    const stethoscope = createPinkStethoscope(0.68);
    stethoscope.position.set(-0.1, 0.95, 0.28);
    stethoscope.rotation.y = 0.45;
    shrineGroup.add(stethoscope);

    worldGroup.add(shrineGroup);

    // 4. Custom 3D Gift Boxes under the tree
    const giftSpecs = [
      { boxColor: 0xec4899, ribbonColor: 0xfde047, size: 0.68, pos: [0.45, 0, 1.35], rot: 0.4 },
      { boxColor: 0x10b981, ribbonColor: 0xfbcfe8, size: 0.56, pos: [-0.95, 0, 1.15], rot: -0.35 },
      { boxColor: 0xf43f5e, ribbonColor: 0xfbbf24, size: 0.48, pos: [0.85, 0, -1.25], rot: 0.8 },
      { boxColor: 0xa855f7, ribbonColor: 0xffffff, size: 0.44, pos: [-1.1, 0, -1.1], rot: 0.2 },
    ];
    giftSpecs.forEach((g) => {
      const box = createGiftBox3D(g);
      box.position.set(...g.pos);
      box.rotation.y = g.rot;
      worldGroup.add(box);
    });

    // 5. Custom Striped Pink Candy Canes
    const cane1 = createCandyCane3D(0.95);
    cane1.position.set(-1.35, 0, 0.25);
    cane1.rotation.set(0.05, 0.55, 0.14);
    worldGroup.add(cane1);

    const cane2 = createCandyCane3D(0.85);
    cane2.position.set(1.15, 0, 0.15);
    cane2.rotation.set(-0.04, -0.65, -0.12);
    worldGroup.add(cane2);

    // 6. Floating Medical Capsules Orbiting in Mid-Air
    const orbitGroup = new THREE.Group();
    worldGroup.add(orbitGroup);

    const capsuleColors = [0xec4899, 0x10b981, 0xfbbf24, 0xf472b6];
    const orbitingCapsules = capsuleColors.map((col, idx) => {
      const cap = createMedicalCapsule3D(col, 0.9);
      const angle = (idx / capsuleColors.length) * Math.PI * 2;
      cap.userData = { angle, radius: 2.95, baseY: 2.55 + (idx % 2) * 0.4 };
      orbitGroup.add(cap);
      return cap;
    });

    // 7. 3D Falling Snow & Pink Stardust Particles (adaptive count for low-end devices)
    const snowParticles = createSnowParticleSystem(perf.snow3D);
    scene.add(snowParticles);

    // ================= LOAD USER'S 3 GLB MODELS =================
    const loader = new GLTFLoader();
    const mixers = [];
    const loadedRefs = {
      tree: null,
      santa: null,
      baubles: [],
    };

    const progressMap = { tree: 0, santa: 0, ball: 0 };
    const failed = [];
    let completed = 0;

    const updateProgress = () => {
      const avg = Math.round(((progressMap.tree + progressMap.santa + progressMap.ball) / 3) * 100);
      setLoadProgress(Math.min(100, avg));
    };

    const markDone = () => {
      completed += 1;
      setModelsLoaded(completed);
    };

    // Load Christmas Tree (.glb)
    loader.load(
      treeModelUrl,
      (gltf) => {
        const treeWrap = normalizeGLB(gltf.scene, 4.1);
        treeWrap.position.set(-0.2, 0, -0.35);
        worldGroup.add(treeWrap);
        loadedRefs.tree = treeWrap;
        if (gltf.animations?.length) {
          const mixer = new THREE.AnimationMixer(gltf.scene);
          gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
          mixers.push(mixer);
        }
        progressMap.tree = 1;
        updateProgress();
        markDone();
      },
      (xhr) => {
        if (xhr.total > 0) {
          progressMap.tree = Math.min(1, xhr.loaded / xhr.total);
          updateProgress();
        }
      },
      () => {
        failed.push('Christmas Tree');
        setLoadErrors([...failed]);
        progressMap.tree = 1;
        updateProgress();
        markDone();
      }
    );

    // Load Santa Claus (.glb)
    loader.load(
      santaModelUrl,
      (gltf) => {
        const santaWrap = normalizeGLB(gltf.scene, 2.0);
        santaWrap.position.set(1.65, 0, 0.85);
        santaWrap.rotation.y = -0.5;
        worldGroup.add(santaWrap);
        loadedRefs.santa = santaWrap;
        if (gltf.animations?.length) {
          const mixer = new THREE.AnimationMixer(gltf.scene);
          gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
          mixers.push(mixer);
        }
        progressMap.santa = 1;
        updateProgress();
        markDone();
      },
      (xhr) => {
        if (xhr.total > 0) {
          progressMap.santa = Math.min(1, xhr.loaded / xhr.total);
          updateProgress();
        }
      },
      () => {
        failed.push('Santa Claus');
        setLoadErrors([...failed]);
        progressMap.santa = 1;
        updateProgress();
        markDone();
      }
    );

    // Load Christmas Ball Ornament (.glb) — cloned into 2 floating orbiting ornaments!
    loader.load(
      ballModelUrl,
      (gltf) => {
        const baubleA = normalizeGLB(gltf.scene.clone(true), 0.72);
        const baubleB = normalizeGLB(gltf.scene.clone(true), 0.58);
        baubleA.userData = { angle: 0.6, radius: 2.35, baseY: 3.15 };
        baubleB.userData = { angle: Math.PI + 0.6, radius: 2.55, baseY: 2.3 };
        orbitGroup.add(baubleA, baubleB);
        loadedRefs.baubles = [baubleA, baubleB];
        if (gltf.animations?.length) {
          const mixer = new THREE.AnimationMixer(gltf.scene);
          gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
          mixers.push(mixer);
        }
        progressMap.ball = 1;
        updateProgress();
        markDone();
      },
      (xhr) => {
        if (xhr.total > 0) {
          progressMap.ball = Math.min(1, xhr.loaded / xhr.total);
          updateProgress();
        }
      },
      () => {
        failed.push('Christmas Ball');
        setLoadErrors([...failed]);
        progressMap.ball = 1;
        updateProgress();
        markDone();
      }
    );

    // Subtle GSAP Entrance Pop on the Procedural Pedestal
    gsap.fromTo(
      worldGroup.scale,
      { x: 0.78, y: 0.78, z: 0.78 },
      { x: 1, y: 1, z: 1, duration: 1.0, ease: 'elastic.out(1, 0.6)' }
    );

    // ================= ANIMATION LOOP (pauses when tab is hidden) =================
    let isHidden = document.hidden;
    const onVisibility = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const clock = new THREE.Clock();
    let rafId;
    const renderLoop = () => {
      if (!isHidden) {
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();

        mixers.forEach((m) => m.update(dt));

        // Floating Bethlehem Star
        northStar.rotation.y = t * 0.75;
        northStar.position.y = 4.45 + Math.sin(t * 1.9) * 0.08;

        // Rotating Pink Medical Heart & Stethoscope
        medicalHeart.rotation.y = t * 0.9;
        medicalHeart.position.y = 1.62 + Math.sin(t * 1.8) * 0.09;
        stethoscope.rotation.y = 0.45 + Math.sin(t * 0.8) * 0.25;
        stethoscope.position.y = 0.95 + Math.cos(t * 1.6) * 0.04;

        // Gentle Breathing Bounce for Santa
        if (loadedRefs.santa) {
          loadedRefs.santa.position.y = Math.abs(Math.sin(t * 2.2)) * 0.06;
          loadedRefs.santa.rotation.y = -0.5 + Math.sin(t * 1.1) * 0.14;
        }

        // Orbiting Medical Capsules
        orbitingCapsules.forEach((cap, i) => {
          const a = cap.userData.angle + t * 0.45;
          cap.position.set(
            Math.cos(a) * cap.userData.radius,
            cap.userData.baseY + Math.sin(t * 1.8 + i) * 0.18,
            Math.sin(a) * cap.userData.radius
          );
          cap.rotation.x = t * 0.9 + i;
          cap.rotation.z = t * 0.6;
        });

        // Orbiting Loaded Christmas Ball Ornaments (.glb)
        loadedRefs.baubles.forEach((b, i) => {
          const a = b.userData.angle - t * 0.52;
          b.position.set(
            Math.cos(a) * b.userData.radius,
            b.userData.baseY + Math.sin(t * 2.0 + i * 2) * 0.16,
            Math.sin(a) * b.userData.radius
          );
          b.rotation.y = t * 0.95;
        });

        // 3D Falling Snow & Blizzard Swirl
        const blizzardBoost = blizzardRef.current;
        blizzardRef.current = Math.max(0, blizzardRef.current - dt * 0.45);
        const speedMult = 1 + blizzardBoost * 3.8;

        const posAttr = snowParticles.geometry.getAttribute('position');
        const { speeds, count } = snowParticles.userData;
        for (let i = 0; i < count; i++) {
          let x = posAttr.getX(i);
          let y = posAttr.getY(i) - dt * speeds[i] * speedMult;
          let z = posAttr.getZ(i);

          x += Math.sin(t * 0.8 + i) * dt * (0.28 + blizzardBoost * 2.2);
          z += Math.cos(t * 0.7 + i) * dt * (0.24 + blizzardBoost * 2.0);

          if (y < -0.5) {
            y = 9.5;
            x = (Math.random() - 0.5) * 18;
            z = (Math.random() - 0.5) * 18;
          }
          posAttr.setXYZ(i, x, y, z);
        }
        posAttr.needsUpdate = true;

        controls.update();
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(renderLoop);
    };
    renderLoop();

    // Responsive Resize Observer
    const observer = new ResizeObserver(() => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    observer.observe(mount);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      controls.dispose();
      if (envRT) envRT.dispose();
      if (pmrem) pmrem.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, [webglError]);

  const flyToPreset = (key) => {
    audio.playTap();
    setActivePreset(key);
    const preset = CAMERA_PRESETS[key];
    if (!preset || !cameraRef.current || !controlsRef.current) return;
    gsap.to(cameraRef.current.position, {
      x: preset.pos[0],
      y: preset.pos[1],
      z: preset.pos[2],
      duration: 1.05,
      ease: 'power3.inOut',
    });
    gsap.to(controlsRef.current.target, {
      x: preset.target[0],
      y: preset.target[1],
      z: preset.target[2],
      duration: 1.05,
      ease: 'power3.inOut',
    });
  };

  const triggerBlizzard = () => {
    audio.playChimeSuccess();
    blizzardRef.current = 1.4;
    setBlizzardActive(true);
    launchPinkChristmasBurst({ particleCount: 95, spread: 95, origin: { x: 0.5, y: 0.45 } });
    setTimeout(() => setBlizzardActive(false), 2200);
  };

  const isLoading = modelsLoaded < 3;

  return (
    <div className="relative min-h-[82vh] w-full flex flex-col items-center justify-center p-2 sm:p-4 text-center select-none">
      {/* Header */}
      <div className="relative z-10 flex flex-col items-center mb-3 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/88 border border-violet-300 text-violet-700 font-clinical-mono text-[10px] sm:text-xs uppercase tracking-widest font-semibold mb-1.5 shadow-sm">
          <Box className="w-3.5 h-3.5 text-violet-500" />
          <span>{wonderlandData?.badge || 'Interactive 3D • Three.js Wonderland'}</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
        </div>

        <h2 className="text-3xl sm:text-5xl font-serif-luxury text-violet-950 font-semibold leading-tight">
          {wonderlandData?.title || `3D Christmas World for ${partnerName}`}
        </h2>
        <p className="text-xs sm:text-sm text-violet-900/75 font-medium mt-1 max-w-lg">
          Drag to orbit 360°, scroll to zoom — featuring Santa Claus, stylized Christmas Tree, glowing Ball Ornaments & custom 3D pink medical models.
        </p>
      </div>

      {/* 3D WebGL Stage */}
      <div className="relative w-full max-w-4xl h-[400px] sm:h-[490px] rounded-[2rem] overflow-hidden border-2 border-amber-200/90 shadow-[0_28px_64px_rgba(46,16,101,0.3)] bg-gradient-to-b from-[#1e1038] via-[#3b1f6e] to-[#6d28d9]">
        <div ref={mountRef} className="w-full h-full" data-cursor="Orbit" />

        {/* WebGL Fallback */}
        {webglError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white bg-violet-950/90">
            <Snowflake className="w-10 h-10 text-violet-300 mb-2" />
            <p className="font-serif-luxury text-lg font-semibold">3D view requires WebGL</p>
            <p className="text-xs text-violet-200 mt-1">Please enable hardware acceleration or continue to the next chapter.</p>
          </div>
        )}

        {/* Loading Progress Overlay */}
        <AnimatePresence>
          {isLoading && !webglError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-3 left-3 z-20 px-4 py-2 rounded-2xl bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center gap-3"
            >
              <Snowflake className="w-4 h-4 text-violet-300 animate-spin-slow shrink-0" />
              <div className="text-left">
                <div className="text-[10px] font-clinical-mono uppercase tracking-wider font-bold">
                  Loading 3D Models • {modelsLoaded}/3 ({loadProgress}%)
                </div>
                <div className="w-36 h-1.5 bg-white/20 rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-gradient-to-r from-violet-400 via-amber-300 to-emerald-400 transition-all duration-200"
                    style={{ width: `${loadProgress}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top-Right Scene Controls */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          <button
            onClick={() => setAutoRotate((r) => !r)}
            data-cursor="Toggle"
            className={`px-3 py-1.5 rounded-full text-[11px] font-clinical-mono font-bold backdrop-blur-md border flex items-center gap-1.5 cursor-pointer transition-all ${
              autoRotate
                ? 'bg-violet-500/85 text-white border-violet-300'
                : 'bg-black/50 text-white/85 border-white/20 hover:bg-black/70'
            }`}
          >
            <RotateCw className={`w-3 h-3 ${autoRotate ? 'animate-spin-slow' : ''}`} />
            <span className="hidden sm:inline">Auto-Orbit</span>
          </button>

          <button
            onClick={triggerBlizzard}
            data-cursor="Snow"
            className={`px-3 py-1.5 rounded-full text-[11px] font-clinical-mono font-bold backdrop-blur-md border flex items-center gap-1.5 cursor-pointer transition-all ${
              blizzardActive
                ? 'bg-sky-400/90 text-violet-950 border-white shadow-[0_0_16px_rgba(186,230,253,0.8)]'
                : 'bg-black/50 text-sky-200 border-white/20 hover:bg-black/70'
            }`}
          >
            <Snowflake className="w-3 h-3" />
            <span>Snow Burst</span>
          </button>
        </div>

        {/* Bottom Camera Preset Ribbon */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/20 max-w-[95%] overflow-x-auto [&::-webkit-scrollbar]:hidden">
          {Object.entries(CAMERA_PRESETS).map(([key, preset]) => {
            const Icon = preset.icon;
            const active = activePreset === key;
            return (
              <button
                key={key}
                onClick={() => flyToPreset(key)}
                data-cursor="Focus"
                className={`relative px-3 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                  active ? 'text-violet-950' : 'text-white/90 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cameraPresetPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-200 to-violet-200"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* Subtle Model Legend */}
        <div className="hidden sm:flex absolute bottom-3 left-3 z-20 text-[9px] font-clinical-mono text-violet-100/75 bg-black/35 px-2.5 py-1 rounded-full">
          Drag • Scroll • 3 GLB + 6 Custom 3D Models
        </div>
      </div>

      {loadErrors.length > 0 && (
        <p className="text-[11px] text-rose-600 mt-2 font-medium">
          Could not load: {loadErrors.join(', ')} (custom 3D models are still displayed).
        </p>
      )}

      {/* Next Button */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          audio.playTap();
          onNext();
        }}
        className="mt-5 py-3.5 px-8 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-purple-400 text-white font-serif-luxury tracking-wide text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(139,92,246,0.34)] cursor-pointer"
      >
        <span>{wonderlandData?.buttonText || 'Light the Pink Christmas Tree'}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

export default Christmas3DWonderland;
