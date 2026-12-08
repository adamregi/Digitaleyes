import { Suspense, lazy, useEffect, useRef, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import MobileEyeVisual from './MobileEyeVisual';
import SpotlightCard from './SpotlightCard';
import {
  FadeInOutText,
  MarqueeStrip,
  NeonGlowText,
  SplitTextReveal,
  ThreeDText,
  TypewriterText,
} from './MotionPrimitives';
import { SERVICE_OPTIONS } from '../constants/services';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const HeroAgent3D = lazy(() => import('./HeroAgent3D'));

gsap.registerPlugin(ScrollTrigger);

const heroPhrases = [
  'Quality Lead Generation',
  'AI Chatbots & Agents',
  'High-Converting Websites',
  'Local SEO & Meta Ads',
];

const editorialStats = [
  { value: '13+', label: 'Digital Capabilities' },
  { value: '360°', label: 'Strategy to Execution' },
  { value: 'TN', label: 'Chennai & Coimbatore' },
];

function useMediaQuery(query) {
  return useSyncExternalStore(
    (callback) => {
      if (typeof window === 'undefined') return () => {};
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener('change', callback);
      return () => mediaQuery.removeEventListener('change', callback);
    },
    () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false),
    () => false
  );
}

export default function Hero() {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const hero3DRef = useRef(null);
  const statsRef = useRef(null);

  useEffect(() => {
    if (!isDesktop || reducedMotion || !sectionRef.current || !hero3DRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        hero3DRef.current,
        { y: 18, scale: 0.96 },
        {
          y: 0,
          scale: 1,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      gsap.to(hero3DRef.current, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isDesktop, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-[88vh] lg:min-h-screen flex flex-col justify-between pt-24 sm:pt-28 overflow-hidden bg-[#0B1426] bg-grid-pattern"
    >
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#EEF2F6]/[0.08] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#3DF5A6]/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-6 w-full my-auto pb-10 sm:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
        {/* Left Asymmetric Editorial Content (always opacity: 1 at y=0) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#EEF2F6]/20 bg-[#EEF2F6]/[0.06] text-xs sm:text-sm text-[#EEF2F6]">
            <Sparkles className="w-3.5 h-3.5 text-[#3DF5A6] fill-[#3DF5A6]" />
            <FadeInOutText text="Your Dedicated Digital Growth Partner" />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[3.9rem] font-bold tracking-tight leading-[1.08] text-[#EEF2F6]">
            <SplitTextReveal text="You Run Your Business." immediate />{' '}
            <ThreeDText
              text="We Grow It Digitally."
              immediate
              className="text-transparent bg-clip-text bg-gradient-to-r from-[#EEF2F6] via-[#9AFBD0] to-[#3DF5A6]"
            />
          </h1>

          <div className="text-sm sm:text-base font-medium text-[#EEF2F6]/90 min-h-[24px]">
            <span className="text-[#EEF2F6]/80 mr-2">Specialised in:</span>
            <TypewriterText phrases={heroPhrases} className="text-[#3DF5A6] font-semibold" />
          </div>

          <p className="text-base sm:text-lg text-[#EEF2F6]/80 max-w-xl leading-relaxed">
            Build a stronger brand, reach the right customers and generate quality
            leads with <strong className="text-[#EEF2F6]">Digital Eyes</strong>. We
            bring strategy, creativity and technology together to help your
            business grow in the digital world.
          </p>

          <p className="text-sm font-semibold tracking-wide text-[#3DF5A6] uppercase">
            <NeonGlowText text="One Team. Complete Digital Solutions." />
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] font-semibold text-sm sm:text-base transition-all shadow-[0_0_25px_rgba(61,245,166,0.38)] hover:shadow-[0_0_35px_rgba(61,245,166,0.62)] focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
            >
              <MessageCircle className="w-4 h-4" />
              Let&apos;s Talk on WhatsApp
            </a>

            <a
              href="#services"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 sm:px-6 py-3 sm:py-3.5 rounded-full border border-[#EEF2F6]/25 hover:border-[#3DF5A6] bg-[#EEF2F6]/[0.06] hover:bg-[#3DF5A6]/10 text-[#EEF2F6] font-medium text-sm sm:text-base transition-all focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
            >
              Explore Our Services
              <ArrowRight className="w-4 h-4 text-[#3DF5A6]" />
            </a>
          </div>

          {/* Editorial Metrics + Location Row */}
          <div
            ref={statsRef}
            className="pt-4 mt-2 border-t border-[#EEF2F6]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex flex-wrap items-center gap-6">
              {editorialStats.map((stat) => (
                <div key={stat.label} className="space-y-0.5">
                  <span className="font-display text-lg sm:text-xl font-bold text-[#3DF5A6] block leading-none">
                    {stat.value}
                  </span>
                  <span className="text-xs text-[#EEF2F6]/75">{stat.label}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-[#EEF2F6]/80">
              <MapPin className="w-4 h-4 text-[#3DF5A6] shrink-0" />
              <span>Serving Chennai, Coimbatore &amp; Across Tamil Nadu.</span>
            </div>
          </div>
        </div>

        {/* 3D Interactive Head inside React Bits SpotlightCard Stage (All Viewports, Single Lazy Canvas) */}
        <div className="lg:col-span-5">
          <div ref={hero3DRef} className="relative">
            <SpotlightCard className="p-2 sm:p-3">
              <div className="flex items-center justify-between px-3 pt-1.5 pb-1 relative z-20">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wider uppercase text-[#EEF2F6]/90">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3DF5A6]" />
                  <span>Digital Eyes • AI Vision</span>
                </span>
                <span className="text-[11px] font-medium text-[#3DF5A6]">
                  {isDesktop ? 'Move & Click' : 'Tap to Blink'}
                </span>
              </div>

              <Suspense
                fallback={
                  <div className="w-full h-[250px] sm:h-[340px] lg:h-[520px] flex items-center justify-center">
                    <MobileEyeVisual />
                  </div>
                }
              >
                <HeroAgent3D isMobile={!isDesktop} />
              </Suspense>
            </SpotlightCard>
          </div>
        </div>
      </div>

      {/* Service Capabilities Marquee Ticker */}
      <div className="relative z-10 w-full">
        <MarqueeStrip items={SERVICE_OPTIONS} className="border-b-0" />
      </div>
    </section>
  );
}
