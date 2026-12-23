const LITE_STORAGE_KEY = 'birthday_lite_mode';

/** Detects whether the user manually forced Lite Mode */
export function getSavedLitePreference() {
  try {
    const val = window.localStorage.getItem(LITE_STORAGE_KEY);
    if (val === '1') return true;
    if (val === '0') return false;
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveLitePreference(isLite) {
  try {
    window.localStorage.setItem(LITE_STORAGE_KEY, isLite ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

/** Detects hardware capability tier: 'low' | 'medium' | 'high' */
export function detectDeviceTier() {
  if (typeof window === 'undefined') return 'medium';

  const saved = getSavedLitePreference();
  if (saved === true) return 'low';
  if (saved === false) return 'high';

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const isSmallScreen = window.innerWidth < 768;
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  if (prefersReduced || saveData || cores <= 2 || memory <= 2) return 'low';
  if (cores <= 4 || memory <= 4 || isSmallScreen) return 'medium';
  return 'high';
}

/** Returns tuned rendering parameters for 2D canvas, 3D WebGL, and animations */
export function getPerfConfig(forceLite = null) {
  const tier =
    forceLite === true ? 'low' : forceLite === false ? 'high' : detectDeviceTier();

  if (tier === 'low') {
    return {
      tier: 'low',
      isLowEnd: true,
      maxDpr: 1.0,
      canvasSnow2D: 20,
      snow3D: 150,
      treeSnow3D: 90,
      enableShadows: false,
      shadowSize: 256,
      enableEnvMap: false,
      enableAntialias: false,
      maxTrailSparkles: 22,
      fireworkIntervalMs: 1850,
      fireworkParticles: 24,
      videoPreload: 'metadata',
    };
  }

  if (tier === 'medium') {
    return {
      tier: 'medium',
      isLowEnd: false,
      maxDpr: 1.5,
      canvasSnow2D: 38,
      snow3D: 340,
      treeSnow3D: 160,
      enableShadows: true,
      shadowSize: 512,
      enableEnvMap: true,
      enableAntialias: true,
      maxTrailSparkles: 42,
      fireworkIntervalMs: 1350,
      fireworkParticles: 36,
      videoPreload: 'metadata',
    };
  }

  return {
    tier: 'high',
    isLowEnd: false,
    maxDpr: 2.0,
    canvasSnow2D: 64,
    snow3D: 560,
    treeSnow3D: 240,
    enableShadows: true,
    shadowSize: 1024,
    enableEnvMap: true,
    enableAntialias: true,
    maxTrailSparkles: 68,
    fireworkIntervalMs: 1100,
    fireworkParticles: 48,
    videoPreload: 'auto',
  };
}
