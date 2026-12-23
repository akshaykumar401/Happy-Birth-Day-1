import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { getPerfConfig } from '../utils/deviceTier';

const FAIRY_BULBS = Array.from({ length: 16 }, (_, i) => {
  const palette = ['#fbbf24', '#f472b6', '#ffffff', '#fda4af', '#fde68a', '#34d399'];
  const t = i / 15;
  const sag = Math.sin(t * Math.PI) * 26;
  return {
    id: i,
    left: `${3 + t * 94}%`,
    top: `${6 + sag}px`,
    color: palette[i % palette.length],
    delay: (i * 0.28) % 2.8,
  };
});

const BackgroundAmbiance = ({ liteMode = false }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const sparklesRef = useRef([]);

  const [twinkles] = useState(() =>
    Array.from({ length: 24 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 90,
      size: Math.random() * 2.8 + 1.4,
      duration: Math.random() * 3 + 2.2,
      delay: Math.random() * 4,
      color: i % 3 === 0 ? '#f59e0b' : i % 3 === 1 ? '#f472b6' : '#ffffff',
    }))
  );

  useEffect(() => {
    const perf = getPerfConfig(liteMode ? true : null);

    // Subtle orb drift on non-low-end devices only
    const gctx = gsap.context(() => {
      if (!perf.isLowEnd) {
        gsap.to('.gsap-orb-pink', {
          x: 32,
          y: 20,
          duration: 10,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
        gsap.to('.gsap-orb-gold', {
          x: -28,
          y: -22,
          duration: 12,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, containerRef);

    const canvas = canvasRef.current;
    if (!canvas) return () => gctx.revert();
    const ctx = canvas.getContext('2d', { alpha: true });

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const snowflakes = Array.from({ length: perf.canvasSnow2D }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3.2 + 1.3,
      vx: (Math.random() - 0.5) * 0.4,
      vy: Math.random() * 0.8 + 0.42,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.018 + 0.008,
      alpha: Math.random() * 0.6 + 0.25,
      kind: Math.random() > (perf.isLowEnd ? 0.92 : 0.78) ? 'crystal' : Math.random() > 0.62 ? 'pink' : 'snow',
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.014,
    }));

    const drawCrystal = (x, y, radius, rotation, color, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.9, radius * 0.22);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -radius * 1.85);
        ctx.stroke();
      }
      ctx.restore();
    };

    let animationId;
    let isHidden = document.hidden;

    const render = () => {
      if (!isHidden) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < snowflakes.length; i++) {
          const f = snowflakes[i];
          f.sway += f.swaySpeed;
          f.x += f.vx + Math.sin(f.sway) * 0.34;
          f.y += f.vy;
          f.rot += f.vRot;

          if (f.y > canvas.height + 16) {
            f.y = -16;
            f.x = Math.random() * canvas.width;
          }
          if (f.x > canvas.width + 16) f.x = -16;
          if (f.x < -16) f.x = canvas.width + 16;

          if (f.kind === 'crystal') {
            drawCrystal(f.x, f.y, f.r, f.rot, '#ffffff', f.alpha * 0.85);
          } else if (f.kind === 'pink') {
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.rotate(f.rot);
            ctx.globalAlpha = f.alpha * 0.55;
            ctx.fillStyle = '#f472b6';
            ctx.beginPath();
            ctx.ellipse(0, 0, f.r * 1.5, f.r * 0.9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            ctx.save();
            ctx.globalAlpha = f.alpha;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // Pointer sparkles (skipped on ultra-low or kept tiny)
        const now = Date.now();
        const sparkles = sparklesRef.current;
        for (let i = sparkles.length - 1; i >= 0; i--) {
          const s = sparkles[i];
          const age = now - s.birth;
          if (age > s.life) {
            sparkles.splice(i, 1);
            continue;
          }
          const p = age / s.life;
          s.x += s.vx;
          s.y += s.vy;
          ctx.save();
          ctx.globalAlpha = (1 - p) * s.baseAlpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * (1 - p * 0.45), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    const onVisibility = () => {
      isHidden = document.hidden;
    };

    const addTrail = (x, y) => {
      if (perf.maxTrailSparkles <= 0) return;
      const colors = ['#ec4899', '#f9a8d4', '#fbbf24', '#ffffff', '#10b981'];
      sparklesRef.current.push({
        x: x + (Math.random() * 12 - 6),
        y: y + (Math.random() * 12 - 6),
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9 + 0.3,
        size: Math.random() * 2.4 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        birth: Date.now(),
        life: 620,
        baseAlpha: 0.78,
      });
      if (sparklesRef.current.length > perf.maxTrailSparkles) {
        sparklesRef.current.shift();
      }
    };

    const onMove = (e) => {
      if (e.pointerType !== 'touch') addTrail(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(animationId);
      gctx.revert();
    };
  }, [liteMode]);

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Lush Blush-Pearl Winter Base Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#fff8fc] via-[#fde8f2] to-[#f6cfe3]" />
      <div className="absolute inset-0 bg-medical-frost opacity-70" />

      {/* Zero-Blur Radial Gradient Halos (10× faster than CSS blur-[140px] on mobile GPUs!) */}
      <div
        className="gsap-orb-pink absolute -top-40 -left-40 w-[680px] h-[680px] rounded-full will-change-transform"
        style={{
          background: 'radial-gradient(circle, rgba(244,114,182,0.3) 0%, rgba(251,207,232,0.14) 45%, transparent 72%)',
        }}
      />
      <div
        className="gsap-orb-gold absolute -bottom-40 -right-40 w-[700px] h-[700px] rounded-full will-change-transform"
        style={{
          background: 'radial-gradient(circle, rgba(251,191,36,0.24) 0%, rgba(249,168,212,0.12) 48%, transparent 74%)',
        }}
      />
      <div
        className="absolute top-1/4 right-1/4 w-[480px] h-[480px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(52,211,153,0.14) 0%, transparent 70%)',
        }}
      />

      {/* Soft Christmas Fairy-Light Garland (desktop) */}
      <div className="hidden sm:block absolute top-0 left-0 right-0 h-14 z-10 pointer-events-none">
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-full h-14 opacity-50">
          <path d="M0 4 Q 600 62 1200 4" fill="none" stroke="#d97706" strokeWidth="1.5" strokeOpacity="0.45" />
        </svg>
        {FAIRY_BULBS.map((b) => (
          <div
            key={b.id}
            className="absolute -translate-x-1/2 animate-fairy-twinkle rounded-full"
            style={{
              left: b.left,
              top: b.top,
              width: '8px',
              height: '8px',
              backgroundColor: b.color,
              boxShadow: liteMode ? `0 0 6px ${b.color}` : `0 0 12px 3px ${b.color}bb`,
              animationDelay: `${b.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Delicate Twinkling Stars */}
      {!liteMode &&
        twinkles.map((s) => (
          <div
            key={s.id}
            className="absolute rounded-full"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              backgroundColor: s.color,
              boxShadow: `0 0 8px ${s.color}`,
              animation: `fairyTwinkle ${s.duration}s infinite ease-in-out ${s.delay}s`,
            }}
          />
        ))}

      {/* Decorative Corner Frost Filigree */}
      <div className="hidden lg:block fixed bottom-6 left-6 text-pink-300/45 text-5xl font-serif-luxury select-none pointer-events-none">
        ❄
      </div>
      <div className="hidden lg:block fixed bottom-6 right-6 text-amber-300/45 text-5xl font-serif-luxury select-none pointer-events-none">
        ✦
      </div>

      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10" />
    </div>
  );
};

export default BackgroundAmbiance;
