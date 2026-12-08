import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

/**
 * Adapted from React Bits Spotlight Card (https://www.reactbits.dev/components/spotlight-card)
 * Customized with Digital Eyes tokens (#0B1426, #EEF2F6, #3DF5A6) and reduced-motion support.
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(61, 245, 166, 0.22)',
  borderColor = 'rgba(61, 245, 166, 0.65)',
  spotlightSize = 280,
  ambient = true,
  ...rest
}) {
  const cardRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;

    el.style.setProperty('--spot-x', '50%');
    el.style.setProperty('--spot-y', '45%');
    el.style.setProperty('--spot-size', `${spotlightSize}px`);

    if (!ambient || reducedMotion) return undefined;
    const isFinePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (isFinePointer) return undefined;

    // Gentle ambient spotlight drift on touch devices when no pointer hovers
    let rafId = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = (now - start) * 0.0007;
      const x = 50 + Math.cos(t) * 26;
      const y = 45 + Math.sin(t * 1.3) * 22;
      el.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
      el.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
      el.style.setProperty('--spot-active', '0.75');
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [ambient, reducedMotion, spotlightSize]);

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el || reducedMotion) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);
    el.style.setProperty('--spot-active', '1');
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--spot-active', '0');
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative overflow-hidden rounded-3xl border border-[#EEF2F6]/15 bg-[#0B1426]/80 backdrop-blur-md shadow-[0_20px_60px_rgba(4,8,18,0.65)] ${className}`}
      {...rest}
    >
      {/* Dynamic border glow following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] p-[1px] transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-active, 0)',
          background: `radial-gradient(var(--spot-size, 280px) circle at var(--spot-x, 50%) var(--spot-y, 45%), ${borderColor}, transparent 68%)`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      {/* Dynamic surface spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-active, 0)',
          background: `radial-gradient(var(--spot-size, 280px) circle at var(--spot-x, 50%) var(--spot-y, 45%), ${spotlightColor}, transparent 70%)`,
        }}
      />

      {/* Crisp HUD corner accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 w-3.5 h-3.5 border-t-2 border-l-2 border-[#3DF5A6]/60 rounded-tl-md z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 w-3.5 h-3.5 border-t-2 border-r-2 border-[#3DF5A6]/60 rounded-tr-md z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 w-3.5 h-3.5 border-b-2 border-l-2 border-[#3DF5A6]/60 rounded-bl-md z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 w-3.5 h-3.5 border-b-2 border-r-2 border-[#3DF5A6]/60 rounded-br-md z-20"
      />

      {children}
    </div>
  );
}
