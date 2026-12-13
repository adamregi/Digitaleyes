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
    question: 'Struggling to find a reliable digital marketing team?',
    solution: 'One dedicated team accountable for strategy, execution, and reporting.',
  },
  {
    question: 'Spending money on advertisements without getting quality leads?',
    solution: 'Conversion-focused targeting, creatives, and lead qualification built for ROI.',
  },
  {
    question: 'Not getting enough visibility on Google?',
    solution: 'Local SEO, Google Business Profile optimisation, and search authority.',
  },
  {
    question: 'Finding it difficult to manage social media consistently?',
    solution: 'End-to-end content calendars, reels, graphics, and consistent publishing.',
  },
  {
    question: "Having a website that doesn't generate enquiries?",
    solution: 'Fast, mobile-first, conversion-engineered websites with clear enquiry paths.',
  },
  {
    question: 'Tired of coordinating with multiple freelancers?',
    solution: 'Designers, developers, ad specialists, and AI creators under one roof.',
  },
  {
    question: 'Unsure which digital marketing strategy works for your business?',
    solution: 'Customised roadmaps tailored to your industry, market, and budget.',
  },
];

const pillars = [
  {
    index: '01',
    title: 'Our Mission',
    text: 'To empower businesses with reliable, creative and performance-focused digital marketing solutions that simplify their journey towards online growth.',
  },
  {
    index: '02',
    title: 'Our Vision',
    text: 'To become a trusted digital growth partner for businesses across Tamil Nadu and beyond, helping brands unlock their full digital potential through creativity, technology and strategic marketing.',
  },
  {
    index: '03',
    title: 'Our Philosophy',
    text: "Digital marketing is not just about being seen. It's about being discovered by the right people, building meaningful connections and creating opportunities for business growth. We believe in creativity with purpose, strategies backed by data and partnerships built on trust.",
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
      className="fluid-section bg-[#F32E35] text-[#08070B] border-t border-[#2A2738] relative overflow-x-clip"
    >
      <div ref={sectionRef} className="fluid-container space-y-14 sm:space-y-20 lg:space-y-24">
        {/* Split Sticky-Left / Editorial Right Layout (Preserves 2-col on md+) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="md:col-span-5 md:sticky md:top-24 space-y-4 sm:space-y-5">
            <p className="fluid-label font-semibold uppercase text-[#08070B]">
              About Us
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#08070B]">
              <BlurSharpReveal>
                <span>More Than an Agency.</span>{' '}
                <span className="underline decoration-[#4E50DE] decoration-2 underline-offset-4">Your Digital Growth Team.</span>
              </BlurSharpReveal>
            </h2>
            <p className="text-[#08070B] font-medium fluid-body-lg">
              Finding the right digital marketing team shouldn&apos;t be a challenge.
            </p>
            <div className="pt-1">
              <MagneticButton
                as="a"
                variant="secondary"
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg fluid-body-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#08070B] focus-visible:outline-offset-2"
              >
                <span>Get to Know Us</span>
                <ArrowRight className="w-4 h-4 text-[#8B8DF2] shrink-0" />
              </MagneticButton>
            </div>
          </div>

          <div className="md:col-span-7 space-y-12">
            {/* Paragraph-staggered editorial copy */}
            <LineStaggerGroup className="space-y-4 sm:space-y-5 text-[#08070B] fluid-body-lg max-w-[62ch]">
              <p>
                <strong className="text-[#08070B] font-semibold">Digital Eyes</strong> is a full-service
                digital marketing agency dedicated to helping businesses establish a
                powerful online presence, connect with the right audience and unlock
                new growth opportunities.
              </p>
              <p>
                We understand that business owners often struggle to find reliable
                marketing professionals, manage multiple freelancers and achieve
                meaningful results from their digital investments.
              </p>
              <p>
                That&apos;s why we bring everything your business needs under one
                roof. From strategic marketing and performance advertising to website
                development, creative design and AI-powered content, we provide
                customised solutions aligned with your business goals.
              </p>
              <p className="text-[#08070B] font-medium pt-5 border-t border-[#08070B]/20">
                Whether you&apos;re a startup, a growing business or an established
                brand, we work as an extension of your team.{' '}
                <ScrollScrubHighlight
                  text="You focus on running your business. We'll focus on your digital growth."
                  accentStartIndex={6}
                  variant="light"
                  className="font-semibold"
                />
              </p>
            </LineStaggerGroup>

            {/* Hairline Editorial Pain Points Stack */}
            <div className="space-y-5 pt-4">
              <div className="space-y-2">
                <h3 className="font-display fluid-subhead font-bold text-[#08070B]">
                  <SplitTextReveal text="Great Business. Struggling With Digital Marketing?" />
                </h3>
                <p className="text-[#08070B] fluid-body-sm max-w-[58ch]">
                  Running a business is already a full-time responsibility. Managing
                  your digital marketing shouldn&apos;t become another challenge.
                </p>
              </div>

              <div ref={painListRef} className="divide-y divide-[#08070B]/20 border-y border-[#08070B]/20">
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
                      className={`pain-card py-4 px-3 sm:px-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#08070B] focus-visible:outline-offset-2 ${
                        isActive ? 'bg-[#08070B] text-[#FEFEFE] rounded-lg my-1' : 'text-[#08070B] hover:bg-[#08070B]/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <span className={`fluid-body-sm font-medium block ${isActive ? 'text-[#FEFEFE]' : 'text-[#08070B]'}`}>
                            {point.question}
                          </span>
                          {isActive && (
                            <span className="inline-flex items-start gap-2 text-xs sm:text-sm font-medium text-[#8B8DF2]">
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#F32E35]" />
                              <span>{point.solution}</span>
                            </span>
                          )}
                        </div>
                        <span className={`shrink-0 mt-0.5 ${isActive ? 'text-[#F32E35]' : 'text-[#08070B]'}`} aria-hidden="true">
                          {isActive ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="fluid-body-sm text-[#08070B] font-medium">
                  One reliable team. One clear strategy. Complete digital marketing support.
                </p>
                <MagneticButton
                  as="a"
                  variant="secondary"
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-lg fluid-body-sm font-semibold shrink-0 focus-visible:outline-2 focus-visible:outline-[#08070B] focus-visible:outline-offset-2"
                >
                  <span>Let&apos;s Solve Your Marketing Challenges</span>
                  <ArrowRight className="w-4 h-4 text-[#8B8DF2] shrink-0" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>

        {/* Asymmetric Editorial Composition for Mission, Vision, Philosophy (Preserves 2-col on sm+/md+ & 12-col on lg+) */}
        <div
          ref={pillarsRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-7 lg:gap-10 pt-10 border-t border-[#08070B]/20"
        >
          <div className="pillar-card lg:col-span-5 pt-5 border-t-2 border-[#08070B] space-y-2.5">
            <span className="font-display text-xs font-semibold text-[#08070B] tabular-nums block">
              {pillars[0].index}
            </span>
            <h3 className="font-display fluid-subhead font-bold text-[#08070B]">
              {pillars[0].title}
            </h3>
            <p className="fluid-body-sm text-[#08070B]">
              {pillars[0].text}
            </p>
          </div>

          <div className="pillar-card lg:col-span-7 pt-5 border-t-2 border-[#4E50DE] space-y-2.5">
            <span className="font-display text-xs font-semibold text-[#08070B] tabular-nums block">
              {pillars[1].index}
            </span>
            <h3 className="font-display fluid-subhead font-bold text-[#08070B]">
              {pillars[1].title}
            </h3>
            <p className="fluid-body-sm text-[#08070B] max-w-[60ch]">
              {pillars[1].text}
            </p>
          </div>

          <div className="pillar-card sm:col-span-2 lg:col-span-12 pt-6 border-t border-[#08070B]/20 grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-10 items-baseline">
            <div className="md:col-span-4 space-y-1">
              <span className="font-display text-xs font-semibold text-[#08070B] tabular-nums block">
                {pillars[2].index}
              </span>
              <h3 className="font-display fluid-subhead font-bold text-[#08070B]">
                {pillars[2].title}
              </h3>
            </div>
            <p className="md:col-span-8 fluid-body-lg text-[#08070B] max-w-[65ch]">
              {pillars[2].text}
            </p>
          </div>
        </div>
      </div>
    </SmoothSection>
  );
}
