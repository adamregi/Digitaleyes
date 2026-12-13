import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../constants/motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2.5px] bg-[#4E50DE] origin-left z-[60] pointer-events-none"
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

/**
 * Word-stagger masked reveal playing once on scroll (or immediately on hero).
 */
export function SplitTextReveal({
  text,
  className = '',
  wordClassName = '',
  delay = 0,
  immediate = false,
}) {
  const words = text.split(' ');
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return undefined;
    const wordEls = containerRef.current.querySelectorAll('.split-word-inner');
    if (!wordEls.length) return undefined;

    if (immediate) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          wordEls,
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: MOTION.durations.base,
            delay,
            stagger: MOTION.stagger.tight,
            ease: MOTION.ease.gsap,
            clearProps: 'transform',
          }
        );
      }, containerRef);
      return () => ctx.revert();
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordEls,
        { yPercent: 42, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: MOTION.durations.base,
          delay,
          stagger: MOTION.stagger.tight,
          ease: MOTION.ease.gsap,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: containerRef.current,
            start: MOTION.viewportStart,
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
            <span className={`split-word-inner inline-block ${wordClassName}`}>{word}</span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

/**
 * Subtle blur-to-sharp + upward reveal for editorial headings and callouts.
 */
export function BlurSharpReveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { filter: 'blur(6px)', y: 12, opacity: 0 },
        {
          filter: 'blur(0px)',
          y: 0,
          opacity: 1,
          duration: MOTION.durations.slow,
          delay,
          ease: MOTION.ease.gsap,
          clearProps: 'transform,opacity,filter',
          scrollTrigger: {
            trigger: ref.current,
            start: MOTION.viewportStart,
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [delay, reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Masked architectural clip-path reveal for paragraphs and editorial blocks.
 */
export function EditorialMaskReveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { clipPath: 'inset(0 0 18% 0)', y: 12, opacity: 0 },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          opacity: 1,
          duration: MOTION.durations.slow,
          delay,
          ease: MOTION.ease.gsap,
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: ref.current,
            start: MOTION.viewportStart,
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [delay, reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Paragraph/child line stagger reveal for multi-paragraph editorial blocks.
 */
export function LineStaggerGroup({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return undefined;
    const items = ref.current.children;
    if (!items.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: MOTION.durations.base,
          delay,
          stagger: MOTION.stagger.base,
          ease: MOTION.ease.gsap,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: ref.current,
            start: MOTION.viewportStart,
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [delay, reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Scroll-scrubbed word illumination with WCAG 2.1 AA compliant resting & active colors.
 */
export function ScrollScrubHighlight({
  text,
  className = '',
  accentStartIndex = null,
  variant = 'dark',
}) {
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const words = text.split(' ');

  const isLight = variant === 'light';
  const restColor = isLight ? '#14121D' : '#B4B2C2';
  const activeTextColor = isLight ? '#08070B' : '#FEFEFE';
  const accentColor = isLight ? '#08070B' : '#F32E35';

  useEffect(() => {
    if (!containerRef.current) return undefined;
    const wordEls = containerRef.current.querySelectorAll('.scrub-word');
    if (!wordEls.length) return undefined;

    if (reducedMotion) {
      wordEls.forEach((el, idx) => {
        const isAccent = accentStartIndex !== null && idx >= accentStartIndex;
        gsap.set(el, { color: isAccent ? accentColor : activeTextColor });
      });
      return undefined;
    }

    const ctx = gsap.context(() => {
      wordEls.forEach((el, idx) => {
        const isAccent = accentStartIndex !== null && idx >= accentStartIndex;
        gsap.fromTo(
          el,
          { color: restColor },
          {
            color: isAccent ? accentColor : activeTextColor,
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: `top ${88 - Math.min(idx * 2, 24)}%`,
              end: `top ${54 - Math.min(idx * 1.5, 18)}%`,
              scrub: true,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [accentColor, accentStartIndex, activeTextColor, reducedMotion, restColor, text]);

  return (
    <span ref={containerRef} className={className}>
      {words.map((word, idx) => {
        const isAccent = accentStartIndex !== null && idx >= accentStartIndex;
        return (
          <span key={idx}>
            <span
              className="scrub-word inline-block transition-colors"
              style={{
                color: reducedMotion
                  ? isAccent
                    ? accentColor
                    : activeTextColor
                  : restColor,
              }}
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

/**
 * Tactile card surface with touch press feedback on mobile and subtle cursor highlight on hover devices.
 */
export function SpotlightTiltCard({
  children,
  className = '',
  skipScrollReveal = false,
  variant = 'light',
}) {
  const cardRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (skipScrollReveal || reducedMotion || !cardRef.current) return undefined;
    const el = cardRef.current;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION.durations.base,
          ease: MOTION.ease.gsap,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: MOTION.viewportStart,
            once: true,
          },
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, [reducedMotion, skipScrollReveal]);

  const handlePointerMove = (e) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mx', `${x}px`);
    cardRef.current.style.setProperty('--my', `${y}px`);
    cardRef.current.style.setProperty('--spot-opacity', '1');
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--spot-opacity', '0');
  };

  const spotlightColor =
    variant === 'light' ? 'rgba(78, 80, 222, 0.14)' : 'rgba(78, 80, 222, 0.22)';

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        '--mx': '50%',
        '--my': '50%',
        '--spot-opacity': 0,
      }}
      className={`group relative overflow-hidden active:scale-[0.985] transition-transform duration-150 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-opacity)',
          background: `radial-gradient(260px circle at var(--mx) var(--my), ${spotlightColor}, transparent 75%)`,
        }}
      />
      {children}
    </div>
  );
}

/**
 * Seamless infinite horizontal ticker ribbon for Hero services & Portfolio industries (respects reduced motion).
 */
export function ScrollLinkedRibbon({ items, className = '', variant = 'light' }) {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const isLight = variant === 'light';

  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return undefined;

    if (reducedMotion) {
      tweenRef.current = null;
      gsap.set(trackEl, { clearProps: 'transform' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      tweenRef.current = gsap.fromTo(
        trackEl,
        { xPercent: 0 },
        {
          xPercent: -50,
          duration: 30,
          ease: 'none',
          repeat: -1,
        }
      );
    }, trackRef);

    return () => {
      tweenRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion, items.length]);

  const renderStrip = (copyIndex) => (
    <div
      key={copyIndex}
      aria-hidden={copyIndex > 0 ? 'true' : undefined}
      className="flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8 shrink-0"
    >
      {items.map((item, idx) => (
        <span
          key={`${copyIndex}-${idx}`}
          className={`inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium tracking-tight ${
            isLight ? 'text-[#08070B]' : 'text-[#FEFEFE]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isLight ? 'bg-[#08070B]' : 'bg-[#4E50DE]'
            }`}
          />
          {item}
        </span>
      ))}
    </div>
  );

  return (
    <div
      onMouseEnter={() => tweenRef.current?.pause()}
      onMouseLeave={() => tweenRef.current?.resume()}
      className={`relative overflow-hidden py-3.5 border-y ${
        isLight
          ? 'border-[#08070B]/20 bg-[#F32E35]'
          : 'border-[#2A2738] bg-[#111017]'
      } ${className}`}
    >
      <div
        ref={trackRef}
        className="flex items-center whitespace-nowrap w-max will-change-transform"
      >
        {renderStrip(0)}
        {!reducedMotion && renderStrip(1)}
      </div>
    </div>
  );
}

/**
 * Interactive button system with selective gradient hierarchy, light sweep, and
 * bounded desktop-only cursor magnetic movement + subtle 3D tilt (static on touch).
 */
export function MagneticButton({
  as = 'a',
  variant = 'primary',
  className = '',
  children,
  disabled = false,
  ...props
}) {
  const btnRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  const variantClasses =
    variant === 'secondary'
      ? 'btn-secondary-gradient btn-sweep'
      : 'btn-primary-gradient btn-sweep';

  const handlePointerMove = (e) => {
    const el = btnRef.current;
    if (!el || reducedMotion || disabled || e.pointerType !== 'mouse') return;
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;

    const maxShift = variant === 'primary' ? 5 : 3;
    const maxTilt = variant === 'primary' ? 4 : 2.5;

    el.style.setProperty('--mag-x', `${(relX * maxShift * 2).toFixed(2)}px`);
    el.style.setProperty('--mag-y', `${(relY * maxShift * 2).toFixed(2)}px`);
    el.style.setProperty('--tilt-x', `${(-relY * maxTilt * 2).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${(relX * maxTilt * 2).toFixed(2)}deg`);
    el.style.setProperty('--mag-scale', '1.015');
  };

  const resetPointer = () => {
    const el = btnRef.current;
    if (!el) return;
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--mag-scale', '1');
  };

  const handlePointerDown = () => {
    const el = btnRef.current;
    if (!el || reducedMotion || disabled) return;
    el.style.setProperty('--mag-scale', '0.975');
  };

  const handlePointerUp = () => {
    const el = btnRef.current;
    if (!el || reducedMotion || disabled) return;
    el.style.setProperty('--mag-scale', '1.015');
  };

  const Tag = as === 'button' ? 'button' : 'a';

  return (
    <Tag
      ref={btnRef}
      disabled={Tag === 'button' ? disabled : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`btn-magnetic ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
