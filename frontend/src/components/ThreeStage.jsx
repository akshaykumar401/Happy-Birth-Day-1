import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Snowflake } from 'lucide-react';
import { disposeObject3D } from '../utils/customThreeModels';
import { getPerfConfig } from '../utils/deviceTier';

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Reusable interactive Three.js WebGL stage with adaptive low-end optimization:
 * - Automatic DPR capping & shadow/PMREM skipping on low-end devices
 * - Pauses rendering cleanly when tab is hidden
 * - Clean ResizeObserver, WebGL fallback, and GPU memory disposal
 */
const ThreeStage = ({
  className = 'w-full h-72 sm:h-80',
  cameraPos = [0, 1.4, 5.2],
  cameraTarget = [0, 0.9, 0],
  fov = 40,
  autoRotate = true,
  autoRotateSpeed = 1.0,
  enableZoom = false,
  enableRotate = true,
  enableShadows = true,
  minDistance = 2.4,
  maxDistance = 12,
  cursorLabel = 'Drag 3D',
  onSetup,
}) => {
  const hostRef = useRef(null);
  const onSetupRef = useRef(onSetup);
  const [webglError] = useState(() => !detectWebGL());

  const [camX, camY, camZ] = cameraPos;
  const [tgtX, tgtY, tgtZ] = cameraTarget;

  useEffect(() => {
    onSetupRef.current = onSetup;
  }, [onSetup]);

  useEffect(() => {
    if (webglError) return;
    const host = hostRef.current;
    if (!host) return;

    const perf = getPerfConfig();
    const useShadows = enableShadows && perf.enableShadows;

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

    const width = host.clientWidth || 360;
    const height = host.clientHeight || 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, perf.maxDpr));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    if (useShadows) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    let pmrem = null;
    let envRT = null;
    if (perf.enableEnvMap) {
      pmrem = new THREE.PMREMGenerator(renderer);
      envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
    }

    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 60);
    camera.position.set(camX, camY, camZ);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(tgtX, tgtY, tgtZ);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.enableZoom = enableZoom;
    controls.enableRotate = enableRotate;
    controls.minDistance = minDistance;
    controls.maxDistance = maxDistance;
    controls.maxPolarAngle = Math.PI - 0.18;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = autoRotateSpeed;
    controls.update();

    // Rich Studio Blush-Gold Lighting Rig (looks crisp even without PMREM on low-end!)
    scene.add(new THREE.HemisphereLight(0xfff0f7, 0x6b1a46, perf.enableEnvMap ? 0.95 : 1.4));

    const key = new THREE.DirectionalLight(0xfff7ea, perf.enableEnvMap ? 2.25 : 2.6);
    key.position.set(4, 7, 5);
    if (useShadows) {
      key.castShadow = true;
      key.shadow.mapSize.set(perf.shadowSize, perf.shadowSize);
      key.shadow.bias = -0.0005;
    }
    scene.add(key);

    const pinkFill = new THREE.PointLight(0xf472b6, perf.enableEnvMap ? 9 : 13, 15, 1.3);
    pinkFill.position.set(-3.8, 2.4, 2.8);
    scene.add(pinkFill);

    const goldRim = new THREE.PointLight(0xfbbf24, perf.enableEnvMap ? 8 : 11, 15, 1.3);
    goldRim.position.set(3.5, 2.8, -3);
    scene.add(goldRim);

    const setupRes = onSetupRef.current?.({ scene, camera, renderer, controls, THREE, perf });
    const onTick = typeof setupRes === 'function' ? setupRes : setupRes?.onTick;
    const onPointerDown = typeof setupRes === 'object' ? setupRes?.onPointerDown : null;
    const extraCleanup = typeof setupRes === 'object' ? setupRes?.cleanup : null;

    const handlePointerDown = (e) => {
      if (!onPointerDown) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      onPointerDown({ ndcX, ndcY, clientX: e.clientX, clientY: e.clientY, event: e });
    };

    if (onPointerDown) {
      renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    }

    let isHidden = document.hidden;
    const onVisibility = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const clock = new THREE.Clock();
    let rafId;
    const loop = () => {
      if (!isHidden) {
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();
        if (onTick) onTick(t, dt);
        controls.update();
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(loop);
    };
    loop();

    const observer = new ResizeObserver(() => {
      if (!host) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    observer.observe(host);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (onPointerDown) {
        renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      }
      if (extraCleanup) extraCleanup();
      controls.dispose();
      if (envRT) envRT.dispose();
      if (pmrem) pmrem.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
    };
  }, [
    webglError,
    fov,
    autoRotate,
    autoRotateSpeed,
    enableZoom,
    enableRotate,
    enableShadows,
    minDistance,
    maxDistance,
    camX,
    camY,
    camZ,
    tgtX,
    tgtY,
    tgtZ,
  ]);

  if (webglError) {
    return (
      <div className={`flex flex-col items-center justify-center rounded-3xl bg-pink-100/70 border border-pink-300 text-pink-700 p-4 ${className}`}>
        <Snowflake className="w-8 h-8 mb-1 text-pink-500" />
        <span className="text-xs font-semibold">3D preview requires WebGL</span>
      </div>
    );
  }

  return <div ref={hostRef} data-cursor={cursorLabel} className={`relative select-none ${className}`} />;
};

export default ThreeStage;
