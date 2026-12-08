import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AlertCircle, ArrowRight, CheckCircle2, Compass, Eye, Target } from 'lucide-react';
import {
  FlipText,
  GlitchText,
  ScrollScrubHighlight,
  SlideInText,
  SmoothSection,
  SplitTextReveal,
} from './MotionPrimitives';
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
    title: 'Our Mission',
    icon: Target,
    text: 'To empower businesses with reliable, creative and performance-focused digital marketing solutions that simplify their journey towards online growth.',
  },
  {
    title: 'Our Vision',
    icon: Eye,
    text: 'To become a trusted digital growth partner for businesses across Tamil Nadu and beyond, helping brands unlock their full digital potential through creativity, technology and strategic marketing.',
  },
  {
    title: 'Our Philosophy',
    icon: Compass,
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
        const painCards = painListRef.current.querySelectorAll('.pain-card');
        if (painCards.length) {
          gsap.fromTo(
            painCards,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: painListRef.current,
                start: 'top 90%',
                once: true,
              },
            }
          );
        }
      }

      if (pillarsRef.current) {
        const pillarCards = pillarsRef.current.querySelectorAll('.pillar-card');
        if (pillarCards.length) {
          gsap.fromTo(
            pillarCards,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: pillarsRef.current,
                start: 'top 90%',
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
      className="py-16 sm:py-24 lg:py-32 bg-[#0B1426] border-t border-[#EEF2F6]/15 relative overflow-x-clip"
    >
      <div ref={sectionRef} className="max-w-7xl mx-auto px-5 sm:px-6 space-y-16 sm:space-y-24">
        {/* Split Sticky-Left / Scrolling-Right Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Left Intro + CTA */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3DF5A6] inline-block">
              <GlitchText text="About Us" />
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#EEF2F6] tracking-tight leading-[1.12]">
              <SplitTextReveal text="More Than an Agency." />{' '}
              <SlideInText
                text="Your Digital Growth Team."
                direction="right"
                className="text-[#3DF5A6]"
              />
            </h2>
            <p className="text-[#EEF2F6]/90 font-medium text-base">
              Finding the right digital marketing team shouldn&apos;t be a challenge.
            </p>
            <p className="text-sm sm:text-base text-[#EEF2F6]/75 leading-relaxed">
              We operate as an integrated extension of your business—aligning brand
              strategy, performance media, engineering, and AI automation.
            </p>
            <div className="pt-2">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#EEF2F6]/[0.06] border border-[#EEF2F6]/25 hover:border-[#3DF5A6] hover:bg-[#3DF5A6]/10 text-[#EEF2F6] text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
              >
                Get to Know Us
                <ArrowRight className="w-4 h-4 text-[#3DF5A6]" />
              </a>
            </div>
          </div>

          {/* Scrolling Right Column: Story + Interactive Pain Points Stack */}
          <div className="lg:col-span-7 space-y-10">
            <div className="p-6 sm:p-8 rounded-3xl border border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.04] space-y-5 text-[#EEF2F6]/80 text-base sm:text-lg leading-relaxed">
              <p>
                <strong className="text-[#EEF2F6]">Digital Eyes</strong> is a full-service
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
              <p className="text-[#EEF2F6] font-medium pt-2 border-t border-[#EEF2F6]/15">
                Whether you&apos;re a startup, a growing business or an established
                brand, we work as an extension of your team.{' '}
                <ScrollScrubHighlight
                  text="You focus on running your business. We'll focus on your digital growth."
                  accentStartIndex={6}
                  className="font-semibold"
                />
              </p>
            </div>

            {/* Interactive Pain Points Stack */}
            <div className="p-5 sm:p-8 rounded-3xl border border-[#EEF2F6]/20 bg-[#EEF2F6]/[0.05] space-y-6">
              <div className="space-y-2">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#EEF2F6]">
                  Great Business. Struggling With Digital Marketing?
                </h3>
                <p className="text-[#EEF2F6]/75 text-sm sm:text-base">
                  Running a business is already a full-time responsibility. Managing
                  your digital marketing shouldn&apos;t become another challenge.
                </p>
              </div>

              <div ref={painListRef} className="space-y-3">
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
                      className={`pain-card p-4 rounded-xl border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2 ${
                        isActive
                          ? 'bg-[#0B1426]/90 border-[#3DF5A6] shadow-[0_0_24px_rgba(61,245,166,0.16)]'
                          : 'bg-[#0B1426]/65 border-[#EEF2F6]/15 hover:border-[#EEF2F6]/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-[#3DF5A6] shrink-0 mt-0.5" />
                        <div className="space-y-1.5">
                          <span className="text-sm sm:text-base font-medium text-[#EEF2F6] block">
                            {point.question}
                          </span>
                          {isActive && (
                            <span className="inline-flex items-start gap-2 text-xs sm:text-sm text-[#3DF5A6]">
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#3DF5A6]" />
                              <span>{point.solution}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#EEF2F6]/15">
                <p className="text-sm sm:text-base text-[#EEF2F6]/90 font-medium">
                  One reliable team. One clear strategy. Complete digital marketing support.
                </p>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-full bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] text-sm font-semibold transition-all shadow-[0_0_20px_rgba(61,245,166,0.3)] shrink-0 focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
                >
                  Let&apos;s Solve Your Marketing Challenges
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Mission, Vision, Philosophy Horizontal Ribbon */}
        <div ref={pillarsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="pillar-card p-7 rounded-2xl border border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.04] hover:border-[#3DF5A6] transition-colors space-y-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EEF2F6]/10 border border-[#EEF2F6]/20 flex items-center justify-center text-[#3DF5A6]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#EEF2F6]">
                  <FlipText text={item.title} />
                </h3>
                <p className="text-sm sm:text-base text-[#EEF2F6]/75 leading-relaxed">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </SmoothSection>
  );
}
