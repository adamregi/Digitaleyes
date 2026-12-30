import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CheckCircle2, Plus, Minus } from 'lucide-react';
import {
  BlurSharpReveal,
  LineStaggerGroup,
  MagneticButton,
  ScrollScrubHighlight,
  SmoothSection,
  SplitTextReveal,
} from './MotionPrimitives';
import { MOTION } from '../constants/motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const painPoints = [
  {
    question: 'Low Google visibility?',
    solution: 'Local SEO & GBP built to get your business discovered locally.',
  },
  {
    question: 'Poor-quality leads?',
    solution: 'Targeted campaigns designed to connect with relevant customers.',
  },
  {
    question: 'Wasted advertising budget?',
    solution: 'Strategy-first Meta and Google Ads focused on real enquiries.',
  },
  {
    question: 'Inconsistent social media?',
    solution: 'End-to-end content and management that builds connections.',
  },
  {
    question: 'Website not converting?',
    solution: 'Fast, responsive sites engineered to engage and convert.',
  },
];

const pillars = [
  {
    index: '01',
    title: 'Our Mission',
    text: 'Simplify digital marketing. Empower business growth.',
  },
  {
    index: '02',
    title: 'Our Vision',
    text: 'Become the trusted digital growth partner for businesses across Tamil Nadu and beyond.',
  },
];

export default function About() {
  const sectionRef = useRef(null);
  const painListRef = useRef(null);
  const pillarsRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [selectedPain, setSelectedPain] = useState(0);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      if (painListRef.current) {
        const painRows = painListRef.current.querySelectorAll('.pain-card');
        if (painRows.length) {
          gsap.fromTo(
            painRows,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: MOTION.durations.base,
              stagger: MOTION.stagger.tight,
              ease: MOTION.ease.gsap,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: painListRef.current,
                start: MOTION.viewportStart,
                once: true,
              },
            }
          );
        }
      }

      if (pillarsRef.current) {
        const pillarBlocks = pillarsRef.current.querySelectorAll('.pillar-card');
        if (pillarBlocks.length) {
          gsap.fromTo(
            pillarBlocks,
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: MOTION.durations.base,
              stagger: MOTION.stagger.wide,
              ease: MOTION.ease.gsap,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: pillarsRef.current,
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
      id="about"
      className="fluid-section bg-[#D71920] text-[#101010] border-t border-[#333333] relative overflow-x-clip"
    >
      <div ref={sectionRef} className="fluid-container space-y-14 sm:space-y-20 lg:space-y-24">
        {/* Split Sticky-Left / Editorial Right Layout (Preserves 2-col on md+) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="md:col-span-5 md:sticky md:top-24 space-y-4 sm:space-y-5">
            <p className="fluid-label font-semibold uppercase text-[#101010]">
              Who We Are
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#101010]">
              <BlurSharpReveal>
                <span>You Run Your Business.</span>{' '}
                <span className="underline decoration-[#101010] decoration-2 underline-offset-4">We Grow It Digitally.</span>
              </BlurSharpReveal>
            </h2>
            <p className="text-[#101010] font-medium fluid-body-lg">
              One Team. Complete Digital Solutions.
            </p>
            <div className="pt-1">
              <MagneticButton
                as="a"
                variant="secondary"
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg fluid-body-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#101010] focus-visible:outline-offset-2"
              >
                <span>Let&apos;s Change That ↗</span>
                <ArrowRight className="w-4 h-4 text-[#B8B8B8] shrink-0" />
              </MagneticButton>
            </div>
          </div>

          <div className="md:col-span-7 space-y-12">
            {/* Paragraph-staggered editorial copy */}
            <LineStaggerGroup className="space-y-4 sm:space-y-5 text-[#101010] fluid-body-lg max-w-[62ch]">
              <p>
                <strong className="text-[#101010] font-semibold">Digital Eyes</strong> combines
                marketing, creativity and technology to build stronger brands, generate quality
                leads and drive digital growth.
              </p>
              <p className="text-[#101010] font-medium pt-5 border-t border-[#101010]/20">
                <ScrollScrubHighlight
                  text="One Team. Complete Digital Solutions."
                  accentStartIndex={2}
                  variant="light"
                  className="font-semibold"
                />
              </p>
            </LineStaggerGroup>

            {/* Hairline Editorial Pain Points Stack */}
            <div className="space-y-5 pt-4">
              <div className="space-y-2">
                <p className="fluid-label font-semibold uppercase text-[#101010]">
                  The Problem
                </p>
                <h3 className="font-display fluid-subhead font-bold text-[#101010]">
                  <SplitTextReveal text="Great Business. Invisible Online?" />
                </h3>
              </div>

              <div ref={painListRef} className="divide-y divide-[#101010]/20 border-y border-[#101010]/20">
                {painPoints.map((point, idx) => {
                  const isActive = selectedPain === idx;
                  return (
                    <div
                      key={point.question}
                      onClick={() => setSelectedPain(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedPain(idx);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isActive}
                      className={`pain-card py-4 px-3 sm:px-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#101010] focus-visible:outline-offset-2 ${
                        isActive ? 'bg-[#101010] text-[#F5F5F0] rounded-lg my-1' : 'text-[#101010] hover:bg-[#101010]/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <span className={`fluid-body-sm font-medium block ${isActive ? 'text-[#F5F5F0]' : 'text-[#101010]'}`}>
                            {point.question}
                          </span>
                          {isActive && (
                            <span className="inline-flex items-start gap-2 text-xs sm:text-sm font-medium text-[#B8B8B8]">
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#D71920]" />
                              <span>{point.solution}</span>
                            </span>
                          )}
                        </div>
                        <span className={`shrink-0 mt-0.5 ${isActive ? 'text-[#D71920]' : 'text-[#101010]'}`} aria-hidden="true">
                          {isActive ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="fluid-body-sm text-[#101010] font-medium">
                  Your business deserves better.
                </p>
                <MagneticButton
                  as="a"
                  variant="secondary"
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-lg fluid-body-sm font-semibold shrink-0 focus-visible:outline-2 focus-visible:outline-[#101010] focus-visible:outline-offset-2"
                >
                  <span>Let&apos;s Change That ↗</span>
                  <ArrowRight className="w-4 h-4 text-[#B8B8B8] shrink-0" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>

        {/* Mission & Vision */}
        <div
          ref={pillarsRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-7 lg:gap-10 pt-10 border-t border-[#101010]/20"
        >
          <div className="pillar-card lg:col-span-5 pt-5 border-t-2 border-[#101010] space-y-2.5">
            <span className="font-display text-xs font-semibold text-[#101010] tabular-nums block">
              {pillars[0].index}
            </span>
            <h3 className="font-display fluid-subhead font-bold text-[#101010]">
              {pillars[0].title}
            </h3>
            <p className="fluid-body-sm text-[#101010]">
              {pillars[0].text}
            </p>
          </div>

          <div className="pillar-card lg:col-span-7 pt-5 border-t-2 border-[#101010] space-y-2.5">
            <span className="font-display text-xs font-semibold text-[#101010] tabular-nums block">
              {pillars[1].index}
            </span>
            <h3 className="font-display fluid-subhead font-bold text-[#101010]">
              {pillars[1].title}
            </h3>
            <p className="fluid-body-sm text-[#101010] max-w-[60ch]">
              {pillars[1].text}
            </p>
          </div>
        </div>
      </div>
    </SmoothSection>
  );
}
