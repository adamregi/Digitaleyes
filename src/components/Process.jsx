import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BlurSharpReveal,
  EditorialMaskReveal,
  SmoothSection,
  SplitTextReveal,
} from './MotionPrimitives';
import { MOTION } from '../constants/motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const whyChoose = [
  {
    title: 'Strategy First',
    description: 'Every action has a purpose.',
  },
  {
    title: 'Performance Focused',
    description: 'Beyond likes and impressions.',
  },
  {
    title: 'Creatively Driven',
    description: 'Stand out from the ordinary.',
  },
  {
    title: 'Technology Powered',
    description: 'Smarter tools. Better execution.',
  },
  {
    title: 'Local Expertise',
    description: 'Understand your market.',
  },
  {
    title: 'Dedicated Team',
    description: 'Your extended marketing team.',
  },
];

const steps = [
  {
    number: '01 — Discover',
    title: 'Discover',
    description: 'Understand your business.',
  },
  {
    number: '02 — Strategise',
    title: 'Strategise',
    description: 'Plan your growth.',
  },
  {
    number: '03 — Create',
    title: 'Create',
    description: 'Bring ideas to life.',
  },
  {
    number: '04 — Execute',
    title: 'Execute',
    description: 'Reach the right audience.',
  },
  {
    number: '05 — Optimise',
    title: 'Optimise',
    description: 'Measure and improve.',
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
                backgroundColor: '#D71920',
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
      className="fluid-section bg-[#F5F5F0] text-[#101010] border-t border-[#101010]/15 relative overflow-x-clip"
    >
      <div ref={sectionRef} className="fluid-container space-y-14 sm:space-y-20 lg:space-y-24">
        {/* Why Choose Digital Eyes: 2-col mobile (420px+) / 4-col desktop hairline matrix */}
        <div>
          <div className="max-w-2xl mb-10 sm:mb-12 space-y-3">
            <p className="fluid-label font-semibold uppercase text-[#D71920]">
              The Digital Eyes Difference
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#101010]">
              <BlurSharpReveal>
                <span>Not Just Marketing.</span>{' '}
                <span className="text-[#D71920]">Meaningful Growth.</span>
              </BlurSharpReveal>
            </h2>
          </div>

          <div
            ref={whyRef}
            className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-x-6 sm:gap-x-8 gap-y-7 sm:gap-y-8 border-t border-[#101010]/15 pt-8"
          >
            {whyChoose.map((item, idx) => (
              <div
                key={item.title}
                className="why-card pt-4 border-t border-[#101010]/15 space-y-2"
              >
                <span className="font-display text-xs font-semibold text-[#D71920] tabular-nums block">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display fluid-card-title font-semibold text-[#101010]">
                  {item.title}
                </h3>
                <p className="fluid-body-sm text-[#333333]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Working Process: GSAP ScrollTrigger Animated Vertical Timeline */}
        <div className="pt-8 border-t border-[#101010]/15">
          <EditorialMaskReveal className="max-w-2xl mb-10 sm:mb-12 space-y-3">
            <p className="fluid-label font-semibold uppercase text-[#D71920]">
              How We Work
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#101010]">
              <SplitTextReveal text="From Ideas to Impact." />
            </h2>
          </EditorialMaskReveal>

          <div ref={timelineRef} className="relative pl-8 sm:pl-10 lg:pl-0">
            <div
              aria-hidden="true"
              className="absolute left-3 sm:left-4 lg:left-1/2 top-2 bottom-2 w-[2px] -translate-x-1/2 bg-[#101010]/15"
            />
            <div
              ref={railRef}
              aria-hidden="true"
              className="process-rail absolute left-3 sm:left-4 lg:left-1/2 top-2 bottom-2 w-[2px] -translate-x-1/2 bg-[#D71920] origin-top"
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
                      className="timeline-dot absolute -left-[25px] sm:-left-[30px] lg:left-1/2 top-6 lg:top-1/2 -translate-y-1/2 lg:-translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#F5F5F0] border-2 border-[#D71920] z-10"
                    />

                    <div
                      className={`milestone-card p-5 sm:p-6 rounded-xl border border-[#101010]/15 bg-[#F5F5F0] transition-colors ${
                        isEven ? 'lg:col-start-1' : 'lg:col-start-2'
                      }`}
                    >
                      <span className="inline-block font-display fluid-body-sm font-bold text-[#D71920] mb-2">
                        {step.number}
                      </span>
                      <p className="fluid-body-sm text-[#333333]">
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
