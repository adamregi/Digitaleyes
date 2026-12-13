import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';

const HeroScene3D = lazy(() => import('./HeroScene3D'));
import { MagneticButton, ScrollLinkedRibbon, SplitTextReveal } from './MotionPrimitives';
import { SERVICE_OPTIONS } from '../constants/services';
import { MOTION } from '../constants/motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const editorialStats = [
  { value: '13+', label: 'Digital Capabilities' },
  { value: '360°', label: 'Strategy to Execution' },
  { value: 'TN', label: 'Chennai & Coimbatore' },
];

export default function Hero() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const bgParallaxRef = useRef(null);
  const midParallaxRef = useRef(null);
  const textParallaxRef = useRef(null);
  const stageParallaxRef = useRef(null);
  const eyebrowRef = useRef(null);
  const bodyRef = useRef(null);
  const taglineRef = useRef(null);
  const ctaRef = useRef(null);
  const metaRef = useRef(null);

  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const [heroInView, setHeroInView] = useState(true);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const syncMobile = () => setIsMobile(mq.matches);
    syncMobile();
    mq.addEventListener('change', syncMobile);
    return () => mq.removeEventListener('change', syncMobile);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scroll progress tracking for unified 3D + hero exit choreography
  useEffect(() => {
    const updateScrollProgress = () => {
      const heroEl = sectionRef.current;
      if (!heroEl) return;
      const height = Math.max(heroEl.offsetHeight, window.innerHeight, 1);
      const progress = Math.max(0, Math.min(1, window.scrollY / (height * 0.85)));
      scrollProgressRef.current = progress;
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  // Coordinated one-time Hero entrance (content & primary CTA immediately accessible)
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: MOTION.ease.gsap } });

      if (bgParallaxRef.current) {
        tl.fromTo(
          bgParallaxRef.current,
          { opacity: 0.4, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.55, clearProps: 'opacity,scale' },
          0
        );
      }

      if (eyebrowRef.current) {
        tl.fromTo(
          eyebrowRef.current,
          { y: 8 },
          { y: 0, duration: 0.36, clearProps: 'transform' },
          0.02
        );
      }

      if (bodyRef.current) {
        tl.fromTo(
          bodyRef.current,
          { y: 10 },
          { y: 0, duration: 0.4, clearProps: 'transform' },
          0.14
        );
      }

      if (taglineRef.current) {
        tl.fromTo(
          taglineRef.current,
          { y: 8 },
          { y: 0, duration: 0.34, clearProps: 'transform' },
          0.18
        );
      }

      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current.children,
          { y: 8 },
          { y: 0, duration: 0.34, stagger: 0.05, clearProps: 'transform' },
          0.05
        );
      }

      if (metaRef.current) {
        tl.fromTo(
          metaRef.current.children,
          { y: 8 },
          { y: 0, duration: 0.35, stagger: 0.05, clearProps: 'transform' },
          0.24
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Unified Hero multi-layer parallax: drives DOM layers & feeds shared pointerRef to 3D rig
  useEffect(() => {
    const heroEl = sectionRef.current;
    const layers = [
      { el: bgParallaxRef.current, depthX: -12, depthY: -10 },
      { el: midParallaxRef.current, depthX: -6, depthY: -5 },
      { el: textParallaxRef.current, depthX: 4, depthY: 3 },
      { el: stageParallaxRef.current, depthX: 11, depthY: 9 },
    ];

    const clearLayers = () => {
      layers.forEach(({ el }) => {
        if (el) el.style.transform = '';
      });
      pointerTargetRef.current = { x: 0, y: 0 };
    };

    if (reducedMotion || !heroEl || !heroInView) {
      clearLayers();
      return undefined;
    }

    let currentX = 0;
    let currentY = 0;
    let touchOriginX = 0;
    let touchOriginY = 0;
    let rafId = 0;
    let active = true;

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = heroEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTargetRef.current.x = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      pointerTargetRef.current.y = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    };

    const onPointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      touchOriginX = e.touches[0].clientX;
      touchOriginY = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (e.touches.length !== 1) return;
      const dx = (e.touches[0].clientX - touchOriginX) / 140;
      const dy = (e.touches[0].clientY - touchOriginY) / 140;
      pointerTargetRef.current.x = clamp(dx, -0.85, 0.85);
      pointerTargetRef.current.y = clamp(dy, -0.85, 0.85);
    };

    const onTouchEnd = () => {
      pointerTargetRef.current.x *= 0.25;
      pointerTargetRef.current.y *= 0.25;
    };

    const onOrientation = (e) => {
      if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
      pointerTargetRef.current.x = clamp(e.gamma / 28, -1, 1);
      pointerTargetRef.current.y = clamp((e.beta - 45) / 28, -1, 1);
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    heroEl.addEventListener('touchstart', onTouchStart, { passive: true });
    heroEl.addEventListener('touchmove', onTouchMove, { passive: true });
    heroEl.addEventListener('touchend', onTouchEnd, { passive: true });

    const canListenSensor =
      typeof window !== 'undefined' &&
      'DeviceOrientationEvent' in window &&
      typeof window.DeviceOrientationEvent.requestPermission !== 'function';
    if (canListenSensor) {
      window.addEventListener('deviceorientation', onOrientation, { passive: true });
    }

    const tick = () => {
      if (!active) return;
      if (document.visibilityState === 'visible') {
        currentX += (pointerTargetRef.current.x - currentX) * 0.08;
        currentY += (pointerTargetRef.current.y - currentY) * 0.08;

        for (const layer of layers) {
          if (!layer.el) continue;
          const tx = (currentX * layer.depthX).toFixed(2);
          const ty = (currentY * layer.depthY).toFixed(2);
          layer.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
      heroEl.removeEventListener('touchstart', onTouchStart);
      heroEl.removeEventListener('touchmove', onTouchMove);
      heroEl.removeEventListener('touchend', onTouchEnd);
      if (canListenSensor) {
        window.removeEventListener('deviceorientation', onOrientation);
      }
      clearLayers();
    };
  }, [heroInView, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-[88vh] lg:min-h-[94vh] flex flex-col justify-between pt-24 sm:pt-28 lg:pt-32 overflow-hidden bg-[#08070B] text-[#FEFEFE]"
    >
      {/* Parallax Depth Layer 1: Clean Brand Atmospheric Depth */}
      <div
        ref={bgParallaxRef}
        data-parallax-layer="background"
        aria-hidden="true"
        className="absolute -top-16 right-0 w-[640px] h-[640px] bg-[radial-gradient(circle,rgba(78,80,222,0.14)_0%,rgba(243,46,53,0.08)_40%,rgba(8,7,11,0)_70%)] pointer-events-none will-change-transform"
      />

      {/* Parallax Depth Layer 2: Restrained Subtle Ambient Depth Backdrop */}
      <div
        ref={midParallaxRef}
        data-parallax-layer="mid-backdrop"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_44%,rgba(78,80,222,0.06)_0%,rgba(8,7,11,0)_55%)] will-change-transform"
      />

      {/* Main Reference-Matched Two-Column Hero Composition */}
      <div className="fluid-container w-full flex-1 flex items-center py-6 sm:py-10 lg:py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 lg:gap-10 items-center w-full">
          {/* LEFT SIDE: Eyebrow, Bold Uppercase Headline, Supporting Copy & Primary CTA */}
          <div
            ref={textParallaxRef}
            data-parallax-layer="foreground-copy"
            className="md:col-span-6 lg:col-span-7 space-y-5 sm:space-y-6 will-change-transform"
          >
            <p
              ref={eyebrowRef}
              className="fluid-label font-semibold uppercase tracking-[0.18em] text-[#FEFEFE]"
            >
              Your Dedicated Digital{' '}
              <span className="text-[#F32E35]">Growth Partner</span>
            </p>

            <h1 className="font-display fluid-hero-title font-extrabold uppercase text-[#FEFEFE]">
              <span className="block overflow-hidden">
                <SplitTextReveal text="You Run Your Business." immediate delay={0.04} />
              </span>
              <span className="block overflow-hidden">
                <SplitTextReveal text="We" immediate delay={0.1} />{' '}
                <SplitTextReveal
                  text="Grow It Digitally."
                  wordClassName="hero-gradient-text"
                  immediate
                  delay={0.14}
                />
              </span>
            </h1>

            <div className="space-y-2.5 max-w-[48ch]">
              <p
                ref={taglineRef}
                className="fluid-body-lg font-medium text-[#FEFEFE]/92"
              >
                One Team. Complete Digital Solutions.
              </p>
              <p
                ref={bodyRef}
                className="fluid-body text-[#B4B2C2]"
              >
                Build a stronger brand, reach the right customers and generate quality
                leads with <strong className="text-[#FEFEFE] font-semibold">Digital Eyes</strong>. We
                bring strategy, creativity and technology together to help your
                business grow in the digital world.
              </p>
            </div>

            <div
              ref={ctaRef}
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-2"
            >
              <MagneticButton
                as="a"
                variant="primary"
                href="#contact"
                className="inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 sm:py-4 rounded-[5px] font-semibold fluid-body-sm min-w-[230px] focus-visible:outline-2 focus-visible:outline-[#FEFEFE] focus-visible:outline-offset-2"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Let&apos;s Talk on WhatsApp</span>
              </MagneticButton>

              <MagneticButton
                as="a"
                variant="secondary"
                href="#services"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-4 rounded-[5px] font-medium fluid-body-sm focus-visible:outline-2 focus-visible:outline-[#4E50DE] focus-visible:outline-offset-2"
              >
                <span>Explore Our Services</span>
                <ArrowRight className="w-4 h-4 text-[#F32E35] shrink-0" />
              </MagneticButton>
            </div>
          </div>

          {/* RIGHT SIDE: Large Organic Abstract 3D Sculpture */}
          <div className="md:col-span-6 lg:col-span-5">
            <div
              ref={stageParallaxRef}
              data-parallax-layer="stage-3d"
              className="relative w-full h-[270px] sm:h-[340px] md:h-[430px] lg:h-[520px] will-change-transform"
            >
              <Suspense fallback={null}>
                <HeroScene3D
                  isMobile={isMobile}
                  isInView={heroInView}
                  pointerRef={pointerTargetRef}
                  scrollProgressRef={scrollProgressRef}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </div>

      {/* Unobtrusive Bottom Trust Strip + Capabilities Ribbon */}
      <div className="w-full relative z-10">
        <div className="fluid-container pb-4">
          <div
            ref={metaRef}
            className="pt-4 border-t border-[#2A2738]/75 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5"
          >
            <div className="grid grid-cols-3 gap-4 sm:gap-8 shrink-0">
              {editorialStats.map((stat) => (
                <div key={stat.label} className="space-y-0.5 min-w-0">
                  <span className="font-display text-base sm:text-lg font-bold text-[#F32E35] block leading-none">
                    {stat.value}
                  </span>
                  <span className="text-[11px] sm:text-xs text-[#B4B2C2] block leading-tight">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-[#B4B2C2]">
              <MapPin className="w-4 h-4 text-[#F32E35] shrink-0" />
              <span>Serving Chennai, Coimbatore &amp; Across Tamil Nadu.</span>
            </div>
          </div>
        </div>

        <ScrollLinkedRibbon items={SERVICE_OPTIONS} variant="dark" />
      </div>
    </section>
  );
}
