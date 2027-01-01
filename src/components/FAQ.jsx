import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { BlurSharpReveal, MagneticButton, SmoothSection, SplitTextReveal } from './MotionPrimitives';
import { MOTION } from '../constants/motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const faqs = [
  {
    q: 'What services do you offer?',
    a: 'Local SEO & GBP, Search Engine Optimisation, Meta Ads, Google Ads, Social Media Management, Website Development, E-commerce Development, Lead Generation, AI Video & Editing, Personal Branding, and Graphic Design.',
  },
  {
    q: 'Which locations do you serve?',
    a: 'We serve businesses in Chennai, Coimbatore and across Tamil Nadu.',
  },
  {
    q: 'How much does digital marketing cost?',
    a: 'Pricing depends on your goals, selected services and campaign scope. Contact us on WhatsApp for a customised quotation.',
  },
  {
    q: 'Do you work with small businesses?',
    a: 'Yes. We partner with startups, small businesses, local service providers and established brands.',
  },
  {
    q: 'Do you guarantee Google rankings?',
    a: 'No agency can guarantee specific Google rankings or sales. We focus on sound strategy, continuous optimisation and measurable improvements.',
  },
  {
    q: 'How do I get started?',
    a: 'Message us on WhatsApp with your business goals and we will map out the right growth plan.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!listRef.current) return undefined;
    const items = listRef.current.querySelectorAll('.faq-item');
    if (!items.length) return undefined;

    if (reducedMotion) {
      gsap.set(items, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.set(items, { opacity: 0, y: 14 });
      ScrollTrigger.batch(items, {
        start: MOTION.viewportStart,
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: MOTION.durations.base,
            stagger: MOTION.stagger.tight,
            ease: MOTION.ease.gsap,
            clearProps: 'transform,opacity',
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <SmoothSection id="faq" className="fluid-section bg-[#F5F5F0] text-[#101010] border-t border-[#333333] overflow-x-clip">
      <div ref={sectionRef} className="fluid-container">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Left Heading & CTA (Preserved 2-col on md+) */}
          <div className="md:col-span-4 md:sticky md:top-24 space-y-4 sm:space-y-5">
            <p className="fluid-label font-semibold uppercase text-[#D71920]">
              FAQ
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#101010]">
              <SplitTextReveal text="Good Questions. Clear Answers." />
            </h2>
            <BlurSharpReveal>
              <p className="text-[#101010] fluid-body">
                Quick answers about our services, pricing, locations and how to get started.
              </p>
            </BlurSharpReveal>
            <div className="pt-1">
              <MagneticButton
                as="a"
                variant="secondary"
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg fluid-body-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#101010] focus-visible:outline-offset-2"
              >
                <span>Ask Your Question</span>
                <ArrowRight className="w-4 h-4 text-[#D71920] shrink-0" />
              </MagneticButton>
            </div>
          </div>

          {/* Right Accordion List */}
          <div ref={listRef} className="md:col-span-8 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className={`faq-item rounded-xl border transition-colors ${
                    isOpen
                      ? 'border-[#D71920] bg-[#101010]'
                      : 'border-[#333333] bg-[#101010] hover:border-[#D71920]/70'
                  }`}
                >
                  <button
                    type="button"
                    id={`faq-trigger-${idx}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D71920] focus-visible:outline-offset-2 rounded-xl"
                  >
                    <span className="font-display font-semibold fluid-body-lg text-[#F5F5F0]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#D71920] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[#B8B8B8]' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${idx}`}
                        role="region"
                        aria-labelledby={`faq-trigger-${idx}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: MOTION.durations.fast, ease: MOTION.ease.framer }}
                        className="overflow-hidden"
                      >
                        <p className="px-4 sm:px-6 pb-4 sm:pb-5 fluid-body-sm text-[#B8B8B8]">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SmoothSection>
  );
}
