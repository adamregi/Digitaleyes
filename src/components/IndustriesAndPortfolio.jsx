import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, MoveHorizontal } from 'lucide-react';
import {
  BlurSharpReveal,
  EditorialMaskReveal,
  MagneticButton,
  ScrollLinkedRibbon,
  SmoothSection,
  SplitTextReveal,
} from './MotionPrimitives';
import { MOTION } from '../constants/motion';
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
  const pillsRef = useRef(null);
  const portfolioGridRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      if (pillsRef.current) {
        const pills = pillsRef.current.querySelectorAll('.industry-pill');
        if (pills.length) {
          gsap.fromTo(
            pills,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.36,
              stagger: 0.02,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: pillsRef.current,
                start: MOTION.viewportStart,
                once: true,
              },
            }
          );
        }
      }

      if (portfolioGridRef.current) {
        const rows = portfolioGridRef.current.querySelectorAll('.portfolio-card');
        if (rows.length) {
          gsap.fromTo(
            rows,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: MOTION.durations.base,
              stagger: MOTION.stagger.tight,
              ease: MOTION.ease.gsap,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: portfolioGridRef.current,
                start: MOTION.viewportStart,
                once: true,
              },
            }
          );
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <SmoothSection
      id="portfolio"
      className="fluid-section bg-[#111017] text-[#FEFEFE] border-t border-[#2A2738] overflow-x-clip"
    >
      <div ref={sectionRef} className="space-y-14 sm:space-y-20 lg:space-y-24">
        {/* Industries We Serve */}
        <div className="space-y-8 sm:space-y-10">
          <div className="fluid-container">
            <div className="max-w-2xl space-y-3">
              <p className="fluid-label font-semibold uppercase text-[#F32E35]">
                Industries We Serve
              </p>
              <h2 className="font-display fluid-section-title font-bold text-[#FEFEFE]">
                <SplitTextReveal text="Different Industries. One Growth Mindset." />
              </h2>
              <p className="text-[#B4B2C2] fluid-body-lg">
                Every business has unique challenges, audiences and opportunities.
                Our digital marketing solutions are tailored to the needs of your
                industry.
              </p>
            </div>
          </div>

          <ScrollLinkedRibbon items={industries} variant="dark" />

          <div className="sm:hidden fluid-container flex items-center gap-1.5 text-xs text-[#B4B2C2] -mb-4">
            <MoveHorizontal className="w-3.5 h-3.5 text-[#F32E35]" />
            <span>Swipe horizontally to browse industries</span>
          </div>

          <div
            ref={pillsRef}
            className="fluid-container flex sm:flex-wrap gap-2.5 overflow-x-auto sm:overflow-visible no-scrollbar snap-x snap-mandatory pb-2 sm:pb-0"
          >
            {industries.map((ind) => (
              <span
                key={ind}
                className="industry-pill shrink-0 sm:shrink snap-start px-4 py-2.5 rounded-lg border border-[#2A2738] bg-[#181622] text-xs sm:text-sm font-medium text-[#FEFEFE] hover:border-[#F32E35] transition-colors whitespace-nowrap"
              >
                {ind}
              </span>
            ))}
          </div>

          <div className="fluid-container flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <p className="text-[#B4B2C2] fluid-body-sm">
              No matter your industry, we&apos;re ready to explore new digital
              opportunities for your business.
            </p>
            <MagneticButton
              as="a"
              variant="primary"
              href="#contact"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-lg fluid-body-sm font-semibold shrink-0 focus-visible:outline-2 focus-visible:outline-[#FEFEFE] focus-visible:outline-offset-2"
            >
              <span>Discuss Your Business</span>
              <ArrowRight className="w-4 h-4 text-[#FEFEFE] shrink-0" />
            </MagneticButton>
          </div>
        </div>

        {/* Our Portfolio: 2-Column Editorial Showcase Rows */}
        <div className="fluid-container pt-10 border-t border-[#2A2738]">
          <EditorialMaskReveal className="max-w-3xl mb-10 sm:mb-12 space-y-3">
            <p className="fluid-label font-semibold uppercase text-[#F32E35]">
              Our Portfolio
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#FEFEFE]">
              <BlurSharpReveal>Ideas in Action. Strategies With Purpose.</BlurSharpReveal>
            </h2>
            <p className="text-[#B4B2C2] fluid-body-lg">
              Explore how we bring creativity, strategy and technology together to
              solve real business challenges. From building brand visibility and
              generating enquiries to developing websites and creating cinematic
              AI-powered content, every project is built around a clear business
              objective.
            </p>
          </EditorialMaskReveal>

          <div
            ref={portfolioGridRef}
            className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-x-8 lg:gap-x-10 border-t border-[#2A2738] mb-10"
          >
            {portfolioItems.map((item, idx) => (
              <a
                key={item.title}
                href="#contact"
                className="portfolio-card group py-5 sm:py-6 border-b border-[#2A2738] flex items-center justify-between gap-4 hover:bg-[#181622] px-2 sm:px-3 transition-colors focus-visible:outline-2 focus-visible:outline-[#4E50DE]"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="font-display font-semibold text-[#8B8DF2] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[#B4B2C2] font-medium truncate">{item.tag}</span>
                  </div>
                  <h3 className="font-display fluid-card-title font-semibold text-[#FEFEFE] group-hover:text-[#F32E35] transition-colors truncate">
                    {item.title}
                  </h3>
                </div>

                <span className="w-9 h-9 rounded-lg border border-[#2A2738] bg-[#181622] flex items-center justify-center text-[#F32E35] group-hover:bg-[#4E50DE] group-hover:text-[#FEFEFE] group-hover:border-[#4E50DE] transition-colors shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </a>
            ))}
          </div>

          <MagneticButton
            as="a"
            variant="primary"
            href="#contact"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-lg font-semibold fluid-body-sm focus-visible:outline-2 focus-visible:outline-[#FEFEFE] focus-visible:outline-offset-2"
          >
            <span>Explore Our Portfolio</span>
            <ArrowRight className="w-4 h-4 text-[#FEFEFE] shrink-0" />
          </MagneticButton>
        </div>
      </div>
    </SmoothSection>
  );
}
