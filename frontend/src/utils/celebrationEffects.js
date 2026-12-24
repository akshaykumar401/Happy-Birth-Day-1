import confetti from 'canvas-confetti';

// Brand palette: Lavender, Lilac, Blush Rose, Champagne Gold, Pine Sage & Frost Pearl
export const THEME_COLORS = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ec4899', '#fbbf24', '#fde68a', '#10b981', '#ffffff'];

let cachedSnowflake = null;
let cachedHeart = null;

function getSnowflakeShape() {
  if (!cachedSnowflake && typeof confetti.shapeFromText === 'function') {
    try {
      cachedSnowflake = confetti.shapeFromText({ text: '❄', scalar: 1.6 });
    } catch {
      cachedSnowflake = null;
    }
  }
  return cachedSnowflake;
}

function getHeartShape() {
  if (!cachedHeart && typeof confetti.shapeFromPath === 'function') {
    try {
      cachedHeart = confetti.shapeFromPath({
        path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
      });
    } catch {
      cachedHeart = null;
    }
  }
  return cachedHeart;
}

export function launchPinkChristmasBurst(options = {}) {
  const {
    particleCount = 90,
    spread = 90,
    origin = { x: 0.5, y: 0.55 },
    includeSnow = true,
  } = options;

  confetti({
    particleCount,
    spread,
    origin,
    colors: THEME_COLORS,
    scalar: 1.05,
    ticks: 180,
  });

  if (includeSnow) {
    const snow = getSnowflakeShape();
    const heart = getHeartShape();
    const shapes = [snow, heart].filter(Boolean);
    if (shapes.length > 0) {
      confetti({
        particleCount: Math.max(18, Math.floor(particleCount * 0.25)),
        spread: spread + 15,
        origin,
        shapes,
        colors: ['#a78bfa', '#c4b5fd', '#f472b6', '#fbbf24', '#ffffff'],
        scalar: 1.35,
        gravity: 0.65,
        ticks: 220,
      });
    }
  }
}

export function launchSideSalvo() {
  const colors = ['#8b5cf6', '#c4b5fd', '#ec4899', '#fbbf24', '#10b981', '#ffffff'];
  confetti({
    particleCount: 65,
    angle: 60,
    spread: 68,
    origin: { x: 0.06, y: 0.62 },
    colors,
  });
  confetti({
    particleCount: 65,
    angle: 120,
    spread: 68,
    origin: { x: 0.94, y: 0.62 },
    colors,
  });
}

export function launchMiniSparkle(xNorm = 0.5, yNorm = 0.5, customColors) {
  const heart = getHeartShape();
  confetti({
    particleCount: 28,
    spread: 58,
    origin: { x: xNorm, y: yNorm },
    colors: customColors || ['#8b5cf6', '#c4b5fd', '#fbbf24', '#f472b6', '#ffffff'],
    shapes: heart ? [heart, 'circle'] : ['circle'],
    scalar: 0.95,
    gravity: 0.8,
  });
}
