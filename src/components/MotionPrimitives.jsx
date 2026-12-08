import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#EEF2F6] via-[#3DF5A6] to-[#3DF5A6] origin-left z-[60]"
    />
  );
}

export function SmoothSection({ children, className = '', id }) {
  return (
    <section id={id} className={className}>
      {children}
    </section>
  );
}

export function SplitTextReveal({ text, className = '', delay = 0, immediate = false }) {
  const words = text.split(' ');
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (immediate || reducedMotion || !containerRef.current) return undefined;
    const targets = containerRef.current.querySelectorAll('.split-word-inner');
    if (!targets.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.55,
          delay,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [delay, immediate, reducedMotion, text]);

  return (
    <span ref={containerRef} className={className}>
      {words.map((word, idx) => (
        <span key={idx}>
          <span className="inline-block overflow-hidden align-bottom">
            <span className="inline-block split-word-inner">{word}</span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

export function TypewriterText({ phrases, className = '' }) {
  const shouldReduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) return undefined;
    const current = phrases[index];
    if (!deleting && subIndex === current.length) {
      const pause = setTimeout(() => setDeleting(true), 1600);
      return () => clearTimeout(pause);
    }
    if (deleting && subIndex === 0) {
      const nextTimer = setTimeout(() => {
        setDeleting(false);
        setIndex((prev) => (prev + 1) % phrases.length);
      }, 0);
      return () => clearTimeout(nextTimer);
    }
    const timer = setTimeout(
      () => setSubIndex((prev) => prev + (deleting ? -1 : 1)),
      deleting ? 32 : 62
    );
    return () => clearTimeout(timer);
  }, [subIndex, deleting, index, phrases, shouldReduceMotion]);

  if (shouldReduceMotion) {
    return (
      <span className={`inline-flex items-center ${className}`}>
        <span>{phrases[0]}</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center ${className}`}>
      <span>{phrases[index].substring(0, subIndex)}</span>
      <motion.span
        animate={{ opacity: [1, 0, 1] }}
        transition={{ repeat: Infinity, duration: 0.85 }}
        className="inline-block w-[2px] h-[1em] bg-[#3DF5A6] ml-1"
      />
    </span>
  );
}

export function FadeInOutText({ text, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      animate={{ opacity: [0.7, 1, 0.7] }}
      transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
      className={className}
    >
      {text}
    </motion.span>
  );
}

export function BounceText({ text, className = '' }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: -12, opacity: 0, scale: 0.94 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.55,
          ease: 'back.out(1.7)',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [reducedMotion, text]);

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {text}
    </span>
  );
}

export function SlideInText({ text, direction = 'left', className = '' }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const xOffset = direction === 'left' ? -24 : 24;

  useEffect(() => {
    if (reducedMotion || !ref.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { x: xOffset, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [reducedMotion, text, xOffset]);

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {text}
    </span>
  );
}

export function GlitchText({ text, className = '' }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, skewX: -8 },
        {
          opacity: 1,
          skewX: 0,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [reducedMotion, text]);

  return (
    <span ref={ref} className={`inline-block glitch-hover cursor-default ${className}`}>
      {text}
    </span>
  );
}

export function PopupText({ text, className = '' }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { scale: 0.85, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: 'back.out(1.6)',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [reducedMotion, text]);

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {text}
    </span>
  );
}

export function WavyText({ text, className = '' }) {
  const words = text.split(' ');
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return undefined;
    const targets = containerRef.current.querySelectorAll('.wavy-word');
    if (!targets.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion, text]);

  return (
    <span ref={containerRef} className={className}>
      {words.map((word, idx) => (
        <span key={idx}>
          <span className="inline-block wavy-word">{word}</span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

export function FlipText({ text, className = '' }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [reducedMotion, text]);

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {text}
    </span>
  );
}

export function NeonGlowText({ text, className = '' }) {
  return <span className={`inline-block text-neon-glow ${className}`}>{text}</span>;
}

export function ThreeDText({ text, className = '', immediate = false }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (immediate || reducedMotion || !ref.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [immediate, reducedMotion, text]);

  return (
    <span ref={ref} className={`inline-block text-3d-depth ${className}`}>
      {text}
    </span>
  );
}

export function MarqueeStrip({ items, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div className={`relative overflow-hidden py-4 border-y border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.04] ${className}`}>
        <div className="flex gap-8 whitespace-nowrap w-max px-5 sm:px-6">
          {items.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 text-sm sm:text-base font-medium text-[#EEF2F6]/85"
            >
              <span className="w-2 h-2 rounded-full bg-[#3DF5A6]" />
              {item}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const doubled = [...items, ...items];
  return (
    <div className={`relative overflow-hidden py-4 border-y border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.04] ${className}`}>
      <motion.div
        className="flex gap-8 whitespace-nowrap w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ repeat: Infinity, ease: 'linear', duration: 28 }}
      >
        {doubled.map((item, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-3 text-sm sm:text-base font-medium text-[#EEF2F6]/85"
          >
            <span className="w-2 h-2 rounded-full bg-[#3DF5A6]" />
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Interactive spotlight & 3D perspective tilt card with GSAP ScrollTrigger scale-in.
 */
export function SpotlightTiltCard({
  children,
  className = '',
  revealOnScroll = true,
  skipScrollReveal = false,
  ...rest
}) {
  const cardRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;

    if (reducedMotion || !revealOnScroll || skipScrollReveal) {
      gsap.set(el, { opacity: 1, scale: 1, clearProps: 'transform,opacity' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scale: 0.96, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, [reducedMotion, revealOnScroll, skipScrollReveal]);

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el || reducedMotion) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;

    const rotateY = (px - 0.5) * 8;
    const rotateX = (0.5 - py) * 8;

    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);
    el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative overflow-hidden ${
        reducedMotion ? '' : 'active:scale-[0.98] transition-transform duration-200 will-change-transform'
      } ${className}`}
      {...rest}
    >
      {/* Radial #3DF5A6 cursor-spotlight border & surface glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(300px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(61, 245, 166, 0.14), transparent 72%)',
        }}
      />
      {children}
    </div>
  );
}

/**
 * Splits a narrative sentence into words that scrub from WCAG-compliant #94A3B8 to #EEF2F6 / #3DF5A6 on scroll.
 */
export function ScrollScrubHighlight({
  text,
  accentStartIndex = null,
  className = '',
}) {
  const words = text.split(' ');
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return undefined;
    const targets = containerRef.current.querySelectorAll('.scrub-word');
    if (!targets.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { color: '#94A3B8' },
        {
          color: (idx) =>
            accentStartIndex !== null && idx >= accentStartIndex ? '#3DF5A6' : '#EEF2F6',
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 88%',
            end: 'top 46%',
            scrub: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [accentStartIndex, reducedMotion, text]);

  return (
    <span ref={containerRef} className={className}>
      {words.map((word, idx) => {
        const isAccent = accentStartIndex !== null && idx >= accentStartIndex;
        const staticColor = isAccent ? '#3DF5A6' : '#EEF2F6';
        return (
          <span key={`${word}-${idx}`}>
            <span
              className="scrub-word transition-colors"
              style={{ color: reducedMotion ? staticColor : undefined }}
            >
              {word}
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </span>
  );
}
