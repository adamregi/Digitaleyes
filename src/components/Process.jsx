import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  FlipText,
  PopupText,
  ScrollScrubHighlight,
  SlideInText,
  SmoothSection,
  SplitTextReveal,
  SpotlightTiltCard,
} from './MotionPrimitives';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const whyChoose = [
  {
    title: 'Your Extended Digital Marketing Team',
    description:
      'Get professional digital marketing support without the complexity of hiring and managing an entire in-house marketing team.',
  },
  {
    title: 'Complete Digital Solutions',
    description:
      'From branding and website development to SEO, paid advertising and creative content, everything your business needs is available under one roof.',
  },
  {
    title: 'Customised Marketing Strategies',
    description:
      'Every business is different. We create marketing strategies based on your business objectives, target audience, industry and budget.',
  },
  {
    title: 'Quality Over Quantity',
    description:
      'We focus on relevant audiences, meaningful engagement and quality enquiries rather than simply increasing numbers.',
  },
  {
    title: 'Creativity Meets Technology',
    description:
      'We combine innovative thinking, modern marketing tools, AI-powered content creation and data-driven strategies to help your brand stand out.',
  },
  {
    title: 'Transparent Communication',
    description:
      'We believe in clear communication, performance insights and collaborative working relationships throughout your digital marketing journey.',
  },
  {
    title: 'Local Market Understanding',
    description:
      'With a focus on Chennai, Coimbatore and Tamil Nadu, we develop marketing strategies that connect businesses with their relevant audiences.',
  },
  {
    title: 'Growth-Focused Approach',
    description:
      'Every campaign, creative and strategy is developed with your business objectives in mind.',
  },
];

const steps = [
  {
    number: '01 — Discover',
    title: 'Discover',
    description:
      'We understand your business, target audience, competitors, challenges and growth opportunities.',
  },
  {
    number: '02 — Strategise',
    title: 'Strategise',
    description:
      'We develop a customised digital marketing roadmap aligned with your business objectives and budget.',
  },
  {
    number: '03 — Create',
    title: 'Create',
    description:
      'We bring your strategy to life through engaging content, creative designs, websites and advertising campaigns.',
  },
  {
    number: '04 — Execute',
    title: 'Execute',
    description:
      'We implement your digital marketing strategy across the most relevant platforms to connect with your audience.',
  },
  {
    number: '05 — Analyse & Optimise',
    title: 'Analyse & Optimise',
    description:
      'We monitor performance, identify opportunities and continuously refine our strategies to support your business growth.',
  },
];

export default function Process() {
  const sectionRef = useRef(null);
  const timelineRef = useRef(null);
  const railRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!sectionRef.current || !railRef.current || !timelineRef.current) return undefined;

    if (reducedMotion) {
      gsap.set(railRef.current, { scaleY: 1 });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        railRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top 78%',
            end: 'bottom 78%',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <SmoothSection
      id="process"
      className="py-16 sm:py-24 lg:py-32 bg-[#0B1426] border-t border-[#EEF2F6]/15 relative overflow-x-clip"
    >
      <div ref={sectionRef} className="max-w-7xl mx-auto px-5 sm:px-6 space-y-16 sm:space-y-24">
        {/* Why Choose Digital Eyes (Clean 2x4 Grid) */}
        <div>
          <div className="max-w-2xl mb-12 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3DF5A6]">
              <PopupText text="Why Choose Digital Eyes?" />
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#EEF2F6] tracking-tight leading-[1.12]">
              <SplitTextReveal text="One Team." />{' '}
              <SlideInText
                text="Endless Possibilities."
                direction="left"
                className="text-[#3DF5A6]"
              />
            </h2>
            <p className="text-[#EEF2F6]/80 text-base sm:text-lg">
              <ScrollScrubHighlight
                text="We don't just offer digital marketing services. We work towards becoming a reliable growth partner for your business."
                accentStartIndex={11}
                className="font-medium"
              />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyChoose.map((item) => (
              <SpotlightTiltCard
                key={item.title}
                className="why-card p-5 sm:p-6 rounded-2xl border border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.04] hover:border-[#3DF5A6] transition-colors space-y-2.5"
              >
                <h3 className="font-display text-lg font-semibold text-[#EEF2F6] relative z-10">
                  {item.title}
                </h3>
                <p className="text-sm text-[#EEF2F6]/75 leading-relaxed relative z-10">
                  {item.description}
                </p>
              </SpotlightTiltCard>
            ))}
          </div>
        </div>

        {/* Working Process: GSAP ScrollTrigger Animated Vertical Timeline */}
        <div>
          <div className="max-w-2xl mb-12 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3DF5A6] block">
              Our Working Process
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#EEF2F6] tracking-tight leading-[1.12]">
              <FlipText text="From Vision to Results." />
            </h2>
            <p className="text-[#EEF2F6]/80 text-base sm:text-lg">
              A simple, structured and strategic approach to digital marketing.
            </p>
          </div>

          <div ref={timelineRef} className="relative">
            {/* Vertical Progress Rail */}
            <div
              aria-hidden="true"
              className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-2 bottom-2 w-[2px] bg-[#EEF2F6]/20 rounded-full overflow-hidden"
            >
              <div
                ref={railRef}
                className="w-full h-full bg-gradient-to-b from-[#EEF2F6] via-[#3DF5A6] to-[#3DF5A6] origin-top"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:gap-8">
              {steps.map((step, index) => {
                const isLeft = index % 2 === 0;
                return (
                  <div
                    key={step.number}
                    className="relative pl-12 md:pl-0 flex items-center"
                  >
                    {/* Milestone Node Dot */}
                    <div
                      aria-hidden="true"
                      className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#0B1426] border-2 border-[#3DF5A6] shadow-[0_0_12px_rgba(61,245,166,0.65)] z-10"
                    />

                    {/* Alternating Stepped Milestone Card */}
                    <SpotlightTiltCard
                      className={`milestone-card w-full md:w-[calc(50%-2.5rem)] p-5 sm:p-7 rounded-2xl border border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.05] hover:border-[#3DF5A6] transition-colors ${
                        isLeft ? 'md:mr-auto md:text-right' : 'md:ml-auto md:text-left'
                      }`}
                    >
                      <span className="inline-block font-display text-sm font-bold text-[#3DF5A6] mb-2 relative z-10">
                        {step.number}
                      </span>
                      <p className="text-sm sm:text-base text-[#EEF2F6]/80 leading-relaxed relative z-10">
                        {step.description}
                      </p>
                    </SpotlightTiltCard>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </SmoothSection>
  );
}
