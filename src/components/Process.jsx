import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BlurSharpReveal,
  EditorialMaskReveal,
  ScrollScrubHighlight,
  SmoothSection,
  SplitTextReveal,
} from './MotionPrimitives';
import { MOTION } from '../constants/motion';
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
  const whyRef = useRef(null);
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
      if (whyRef.current) {
        const items = whyRef.current.querySelectorAll('.why-card');
        if (items.length) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: MOTION.durations.base,
              stagger: MOTION.stagger.tight,
              ease: MOTION.ease.gsap,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: whyRef.current,
                start: MOTION.viewportStart,
                once: true,
              },
            }
          );
        }
      }

      gsap.fromTo(
        railRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top 76%',
            end: 'bottom 76%',
            scrub: true,
          },
        }
      );

      const milestones = timelineRef.current.querySelectorAll('.timeline-row');
      milestones.forEach((row) => {
        const dot = row.querySelector('.timeline-dot');
        const card = row.querySelector('.milestone-card');
        ScrollTrigger.create({
          trigger: row,
          start: 'top 74%',
          once: true,
          onEnter: () => {
            if (dot) {
              gsap.to(dot, {
                backgroundColor: '#4E50DE',
                scale: 1.15,
                duration: MOTION.durations.fast,
                ease: 'power2.out',
              });
            }
            if (card) {
              gsap.fromTo(
                card,
                { opacity: 0.65, y: 12 },
                {
                  opacity: 1,
                  y: 0,
                  duration: MOTION.durations.base,
                  ease: MOTION.ease.gsap,
                  clearProps: 'transform,opacity',
                }
              );
            }
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <SmoothSection
      id="process"
      className="fluid-section bg-[#08070B] text-[#FEFEFE] border-t border-[#2A2738] relative overflow-x-clip"
    >
      <div ref={sectionRef} className="fluid-container space-y-14 sm:space-y-20 lg:space-y-24">
        {/* Why Choose Digital Eyes: 2-col mobile (420px+) / 4-col desktop hairline matrix */}
        <div>
          <div className="max-w-2xl mb-10 sm:mb-12 space-y-3">
            <p className="fluid-label font-semibold uppercase text-[#F32E35]">
              Why Choose Digital Eyes?
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#FEFEFE]">
              <BlurSharpReveal>
                <span>One Team.</span>{' '}
                <span className="text-[#F32E35]">Endless Possibilities.</span>
              </BlurSharpReveal>
            </h2>
            <p className="text-[#B4B2C2] fluid-body-lg">
              <ScrollScrubHighlight
                text="We don't just offer digital marketing services. We work towards becoming a reliable growth partner for your business."
                accentStartIndex={11}
                variant="dark"
                className="font-medium"
              />
            </p>
          </div>

          <div
            ref={whyRef}
            className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-x-6 sm:gap-x-8 gap-y-7 sm:gap-y-8 border-t border-[#2A2738] pt-8"
          >
            {whyChoose.map((item, idx) => (
              <div
                key={item.title}
                className="why-card pt-4 border-t border-[#2A2738] space-y-2"
              >
                <span className="font-display text-xs font-semibold text-[#8B8DF2] tabular-nums block">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display fluid-card-title font-semibold text-[#FEFEFE]">
                  {item.title}
                </h3>
                <p className="fluid-body-sm text-[#B4B2C2]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Working Process: GSAP ScrollTrigger Animated Vertical Timeline */}
        <div className="pt-8 border-t border-[#2A2738]">
          <EditorialMaskReveal className="max-w-2xl mb-10 sm:mb-12 space-y-3">
            <p className="fluid-label font-semibold uppercase text-[#F32E35]">
              Our Working Process
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#FEFEFE]">
              <SplitTextReveal text="From Vision to Results." />
            </h2>
            <p className="text-[#B4B2C2] fluid-body-lg">
              A simple, structured and strategic approach to digital marketing.
            </p>
          </EditorialMaskReveal>

          <div ref={timelineRef} className="relative pl-8 sm:pl-10 lg:pl-0">
            <div
              aria-hidden="true"
              className="absolute left-3 sm:left-4 lg:left-1/2 top-2 bottom-2 w-[2px] -translate-x-1/2 bg-[#2A2738]"
            />
            <div
              ref={railRef}
              aria-hidden="true"
              className="process-rail absolute left-3 sm:left-4 lg:left-1/2 top-2 bottom-2 w-[2px] -translate-x-1/2 bg-[#F32E35] origin-top"
            />

            <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:gap-10">
              {steps.map((step, index) => {
                const isEven = index % 2 === 0;
                return (
                  <div
                    key={step.number}
                    className="timeline-row relative lg:grid lg:grid-cols-2 lg:gap-12 items-center"
                  >
                    <span
                      aria-hidden="true"
                      className="timeline-dot absolute -left-[25px] sm:-left-[30px] lg:left-1/2 top-6 lg:top-1/2 -translate-y-1/2 lg:-translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#08070B] border-2 border-[#F32E35] z-10"
                    />

                    <div
                      className={`milestone-card p-5 sm:p-6 rounded-xl border border-[#2A2738] bg-[#111017] transition-colors ${
                        isEven ? 'lg:col-start-1' : 'lg:col-start-2'
                      }`}
                    >
                      <span className="inline-block font-display fluid-body-sm font-bold text-[#F32E35] mb-2">
                        {step.number}
                      </span>
                      <p className="fluid-body-sm text-[#B4B2C2]">
                        {step.description}
                      </p>
                    </div>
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
