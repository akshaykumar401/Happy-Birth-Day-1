import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createMedicalHeartCross,
  createPinkStethoscope,
  createBethlehemStar3D,
  createMedicalCapsule3D,
  disposeObject3D,
} from '../utils/customThreeModels';
import { getPerfConfig } from '../utils/deviceTier';

/** Compact procedural 3D Pink Medical Heart + Gold North Star widget (0 MB download) */
const Mini3DHeartOrnament = ({ size = 150, className = '' }) => {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const perf = getPerfConfig();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: perf.enableAntialias });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, perf.maxDpr));
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 30);
    camera.position.set(0, 0.15, 3.6);

    scene.add(new THREE.AmbientLight(0xfff0f6, 1.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const pinkRim = new THREE.PointLight(0xf472b6, 3.2, 10);
    pinkRim.position.set(-2.5, 1.2, 2.2);
    scene.add(pinkRim);

    const goldRim = new THREE.PointLight(0xfbbf24, 2.8, 10);
    goldRim.position.set(2.5, -1, 2);
    scene.add(goldRim);

    const heart = createMedicalHeartCross(1.0);
    scene.add(heart);

    const steth = createPinkStethoscope(0.72);
    steth.position.set(0, -0.42, 0.36);
    steth.rotation.y = -0.2;
    scene.add(steth);

    const star = createBethlehemStar3D(0.48);
    star.position.set(0, 1.05, 0.1);
    scene.add(star);

    const capA = createMedicalCapsule3D(0xec4899, 0.78);
    const capB = createMedicalCapsule3D(0x10b981, 0.72);
    scene.add(capA, capB);

    let isHidden = document.hidden;
    const onVisibility = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const clock = new THREE.Clock();
    let rafId;
    const renderLoop = () => {
      if (!isHidden) {
        const t = clock.getElapsedTime();
        heart.rotation.y = t * 0.7;
        heart.position.y = Math.sin(t * 1.8) * 0.07 - 0.06;

        steth.rotation.y = -0.2 + Math.sin(t * 0.9) * 0.25;

        star.rotation.y = -t * 1.1;
        star.position.y = 0.96 + Math.sin(t * 2.2) * 0.05;

        capA.position.set(Math.cos(t * 1.2) * 1.15, Math.sin(t * 1.5) * 0.25, Math.sin(t * 1.2) * 0.9);
        capA.rotation.set(t * 0.8, t * 1.2, 0.4);

        capB.position.set(Math.cos(t * 1.2 + Math.PI) * 1.1, Math.sin(t * 1.4 + 1) * 0.28, Math.sin(t * 1.2 + Math.PI) * 0.85);
        capB.rotation.set(-t * 0.7, t * 1.1, -0.5);

        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(renderLoop);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      disposeObject3D(scene);
      renderer.dispose();
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
    };
  }, [size]);

  return <div ref={hostRef} className={`inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }} />;
};

export default Mini3DHeartOrnament;
