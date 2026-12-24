import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Snowflake, Sparkles } from 'lucide-react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, .cursor-pointer, canvas, [data-cursor]';

const CustomCursor = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const [ripples, setRipples] = useState([]);

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const auraRef = useRef(null);
  const labelRef = useRef(null);

  const targetRef = useRef({ x: -100, y: -100 });
  const ringPosRef = useRef({ x: -100, y: -100 });
  const auraPosRef = useRef({ x: -100, y: -100 });
  const initializedRef = useRef(false);
  const isTouchRef = useRef(false);
  const rippleIdRef = useRef(0);

  useEffect(() => {
    const enableCursor = () => {
      if (!document.body.classList.contains('has-custom-cursor')) {
        document.body.classList.add('has-custom-cursor');
      }
    };

    const disableCursor = () => {
      document.body.classList.remove('has-custom-cursor');
    };

    // Wait for first non-touch pointermove to hide the native cursor, so the user never loses visibility

    let rafId;
    const animateLoop = () => {
      const tx = targetRef.current.x;
      const ty = targetRef.current.y;

      // Smooth lerp follow for ring & soft aura
      ringPosRef.current.x += (tx - ringPosRef.current.x) * 0.22;
      ringPosRef.current.y += (ty - ringPosRef.current.y) * 0.22;

      auraPosRef.current.x += (tx - auraPosRef.current.x) * 0.1;
      auraPosRef.current.y += (ty - auraPosRef.current.y) * 0.1;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPosRef.current.x}px, ${ringPosRef.current.y}px, 0)`;
      }
      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${auraPosRef.current.x}px, ${auraPosRef.current.y}px, 0)`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${ringPosRef.current.x + 22}px, ${ringPosRef.current.y + 18}px, 0)`;
      }

      rafId = requestAnimationFrame(animateLoop);
    };

    rafId = requestAnimationFrame(animateLoop);

    const updateHoverState = (target) => {
      if (!target || typeof target.closest !== 'function') {
        setIsHovering(false);
        setCursorLabel('');
        return;
      }
      const interactive = target.closest(INTERACTIVE_SELECTOR);
      setIsHovering(Boolean(interactive));
      const labelled = target.closest('[data-cursor]');
      setCursorLabel(labelled ? labelled.getAttribute('data-cursor') || '' : '');
    };

    const handlePointerMove = (e) => {
      // Ignore touch drags so touch users don't get stuck with a floating cursor
      if (e.pointerType === 'touch') {
        isTouchRef.current = true;
        setIsVisible(false);
        disableCursor();
        return;
      }

      isTouchRef.current = false;
      enableCursor();

      const x = e.clientX;
      const y = e.clientY;
      targetRef.current.x = x;
      targetRef.current.y = y;

      // Snap immediately on first move so cursor never flies in from corner
      if (!initializedRef.current) {
        ringPosRef.current.x = x;
        ringPosRef.current.y = y;
        auraPosRef.current.x = x;
        auraPosRef.current.y = y;
        initializedRef.current = true;
      }

      setIsVisible(true);
      updateHoverState(e.target);
    };

    const handlePointerDown = (e) => {
      if (e.pointerType === 'touch' || isTouchRef.current) return;
      setIsPressed(true);
      rippleIdRef.current += 1;
      const id = rippleIdRef.current;
      const x = e.clientX;
      const y = e.clientY;
      setRipples((prev) => [...prev.slice(-5), { id, x, y }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 620);
    };

    const handlePointerUp = () => setIsPressed(false);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => {
      if (!isTouchRef.current) setIsVisible(true);
    };
    const handleTouchStart = () => {
      isTouchRef.current = true;
      setIsVisible(false);
      disableCursor();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.documentElement.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('touchstart', handleTouchStart);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.documentElement.removeEventListener('mouseenter', handleMouseEnter);
      disableCursor();
    };
  }, []);

  if (typeof document === 'undefined') return null;

  const cursorLayer = (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 99999 }}
      aria-hidden="true"
    >
      {/* Expanding Click Ripple Rings */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="cursor-click-ripple fixed rounded-full border-2 border-violet-500"
          style={{
            left: r.x,
            top: r.y,
            width: 34,
            height: 34,
          }}
        />
      ))}

      {/* Soft Trailing Pink-Gold Ambient Glow */}
      <div
        ref={auraRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: isVisible ? 0.55 : 0,
          transition: 'opacity 180ms ease',
        }}
      >
        <div
          className="rounded-full bg-radial from-violet-400/40 via-amber-200/20 to-transparent blur-md"
          style={{
            width: isHovering ? 76 : 54,
            height: isHovering ? 76 : 54,
            transform: 'translate(-50%, -50%)',
            transition: 'width 200ms ease, height 200ms ease',
          }}
        />
      </div>

      {/* Outer Rose-Gold Halo Ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 160ms ease',
        }}
      >
        <div
          className={`rounded-full flex items-center justify-center transition-all duration-200 ${
            isHovering
              ? 'w-12 h-12 border-2 border-amber-400 bg-violet-200/25 shadow-[0_0_20px_rgba(251,191,36,0.5)]'
              : 'w-9 h-9 border-2 border-violet-500/85 bg-white/15 shadow-[0_0_12px_rgba(139,92,246,0.42)]'
          }`}
          style={{
            transform: `translate(-50%, -50%) scale(${isPressed ? 0.78 : isHovering ? 1.08 : 1})`,
          }}
        >
          {isHovering && (
            <Snowflake className="w-4 h-4 text-violet-600/85 animate-spin-slow" />
          )}
        </div>
      </div>

      {/* Crisp Center Pointer Dot / Hover Sparkle */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 120ms ease',
        }}
      >
        <div
          className="flex items-center justify-center transition-transform duration-120"
          style={{
            transform: `translate(-50%, -50%) scale(${isPressed ? 0.65 : isHovering ? 1.15 : 1})`,
          }}
        >
          {isHovering ? (
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-300 drop-shadow-[0_0_6px_rgba(245,158,11,0.9)]" />
          ) : (
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-violet-600 via-purple-400 to-amber-300 border border-white shadow-[0_0_10px_rgba(139,92,246,0.85)] block" />
          )}
        </div>
      </div>

      {/* Hover Context Label Pill */}
      <div
        ref={labelRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: isVisible && cursorLabel ? 1 : 0,
          transition: 'opacity 160ms ease',
        }}
      >
        <span className="px-2.5 py-0.5 rounded-full bg-violet-600 text-white font-clinical-mono text-[9px] font-bold uppercase tracking-wider shadow-md whitespace-nowrap block">
          {cursorLabel}
        </span>
      </div>
    </div>
  );

  return createPortal(cursorLayer, document.body);
};

export default CustomCursor;
