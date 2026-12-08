import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Briefcase } from 'lucide-react';
import {
  MarqueeStrip,
  PopupText,
  SmoothSection,
  SplitTextReveal,
  SpotlightTiltCard,
} from './MotionPrimitives';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const industries = [
  'Healthcare & Physiotherapy Clinics',
  'Dental Clinics',
  'Construction Companies',
  'Real Estate',
  'Interior Designers',
  'Tiles & Retail Showrooms',
  'Travel & Tourism',
  'Wedding & Photography',
  'Education & Training',
  'E-commerce Brands',
  'Local Service Businesses',
  'Food & Hospitality',
  'Fashion & Lifestyle',
  'Startups & Small Businesses',
  'Professional Services',
];

const portfolioItems = [
  { title: 'Performance Marketing Campaigns', tag: 'Paid Media & ROI' },
  { title: 'Local SEO & Google Rankings', tag: 'Maps & Search' },
  { title: 'Website Design & Development', tag: 'Web Engineering' },
  { title: 'Social Media Management', tag: 'Brand Presence' },
  { title: 'Creative Graphic Designs', tag: 'Visual Identity' },
  { title: 'AI Video Commercials', tag: 'AI Production' },
  { title: 'Lead Generation Campaigns', tag: 'Conversion Funnel' },
  { title: 'Personal Branding', tag: 'Executive Authority' },
];

export default function IndustriesAndPortfolio() {
  const sectionRef = useRef(null);
  const industriesSectionRef = useRef(null);
  const ribbonParallaxRef = useRef(null);
  const pillsRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!sectionRef.current) return undefined;

    const pills = pillsRef.current?.querySelectorAll('.industry-pill') ?? [];

    if (reducedMotion) {
      if (ribbonParallaxRef.current) gsap.set(ribbonParallaxRef.current, { x: 0, clearProps: 'transform' });
      if (pills.length) gsap.set(pills, { opacity: 1, scale: 1, clearProps: 'transform,opacity' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      if (ribbonParallaxRef.current && industriesSectionRef.current) {
        gsap.fromTo(
          ribbonParallaxRef.current,
          { x: 28 },
          {
            x: -28,
            ease: 'none',
            scrollTrigger: {
              trigger: industriesSectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      if (pills.length) {
        gsap.set(pills, { opacity: 0, y: 12 });
        ScrollTrigger.batch(pills, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.03,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            });
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <SmoothSection
      id="portfolio"
      className="py-16 sm:py-24 lg:py-32 bg-[#0B1426] border-t border-[#EEF2F6]/15 overflow-hidden"
    >
      <div ref={sectionRef} className="space-y-16 sm:space-y-24">
        {/* Industries We Serve */}
        <div ref={industriesSectionRef} className="space-y-10">
          <div className="max-w-7xl mx-auto px-5 sm:px-6">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3DF5A6] block">
                Industries We Serve
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#EEF2F6] tracking-tight leading-[1.12]">
                <SplitTextReveal text="Different Industries. One Growth Mindset." />
              </h2>
              <p className="text-[#EEF2F6]/80 text-base sm:text-lg">
                Every business has unique challenges, audiences and opportunities.
                Our digital marketing solutions are tailored to the needs of your
                industry.
              </p>
            </div>
          </div>

          {/* Horizontal Parallax Industries Ribbon (wrapped in overflow-hidden) */}
          <div className="overflow-hidden">
            <div ref={ribbonParallaxRef} className="w-[106%] -ml-[3%]">
              <MarqueeStrip items={industries} />
            </div>
          </div>

          <div ref={pillsRef} className="max-w-7xl mx-auto px-5 sm:px-6 flex flex-wrap gap-3">
            {industries.map((ind) => (
              <span
                key={ind}
                className="industry-pill px-4 py-2 rounded-full border border-[#EEF2F6]/20 bg-[#EEF2F6]/[0.05] text-xs sm:text-sm text-[#EEF2F6]/90 hover:border-[#3DF5A6] hover:text-[#3DF5A6] transition-colors"
              >
                {ind}
              </span>
            ))}
          </div>

          <div className="max-w-7xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <p className="text-[#EEF2F6]/80 text-sm sm:text-base">
              No matter your industry, we&apos;re ready to explore new digital
              opportunities for your business.
            </p>
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-full bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] text-sm font-semibold transition-all shadow-[0_0_20px_rgba(61,245,166,0.3)] shrink-0 focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
            >
              Discuss Your Business
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Our Portfolio: 2-Column Spotlight Grid */}
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="max-w-3xl mb-12 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3DF5A6] block">
              Our Portfolio
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#EEF2F6] tracking-tight leading-[1.12]">
              <PopupText text="Ideas in Action. Strategies With Purpose." />
            </h2>
            <p className="text-[#EEF2F6]/80 text-base sm:text-lg">
              Explore how we bring creativity, strategy and technology together to
              solve real business challenges. From building brand visibility and
              generating enquiries to developing websites and creating cinematic
              AI-powered content, every project is built around a clear business
              objective.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
            {portfolioItems.map((item, idx) => (
              <SpotlightTiltCard
                key={item.title}
                className="portfolio-card p-6 sm:p-7 rounded-2xl border border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.04] hover:border-[#3DF5A6] hover:bg-[#EEF2F6]/[0.08] transition-colors flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 relative z-10">
                  <div className="w-11 h-11 rounded-xl bg-[#EEF2F6]/10 border border-[#EEF2F6]/20 flex items-center justify-center text-[#3DF5A6] shrink-0 group-hover:bg-[#3DF5A6] group-hover:border-[#3DF5A6] group-hover:text-[#0B1426] transition-colors">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-display text-xs font-bold text-[#3DF5A6]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs text-[#EEF2F6]/70">{item.tag}</span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#EEF2F6] group-hover:text-[#3DF5A6] transition-colors">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#3DF5A6] shrink-0 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all relative z-10" />
              </SpotlightTiltCard>
            ))}
          </div>

          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#EEF2F6]/25 hover:border-[#3DF5A6] bg-[#EEF2F6]/[0.06] hover:bg-[#3DF5A6]/10 text-[#EEF2F6] font-semibold text-sm transition-all focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
          >
            Explore Our Portfolio
            <ArrowRight className="w-4 h-4 text-[#3DF5A6]" />
          </a>
        </div>
      </div>
    </SmoothSection>
  );
}
