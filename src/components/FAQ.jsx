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
    q: 'What is Digital Eyes?',
    a: 'Digital Eyes is a full-service digital marketing agency offering SEO, local SEO, Meta Ads, Google Ads, social media management, website development, lead generation, graphic design, personal branding and AI video creation services.',
  },
  {
    q: 'Can Digital Eyes manage my entire digital marketing?',
    a: 'Yes. We can work as your extended digital marketing team, managing multiple aspects of your digital presence based on your business requirements.',
  },
  {
    q: 'Do you work with small businesses and startups?',
    a: 'Yes. We provide customised digital marketing solutions for startups, small businesses, local service providers and established brands.',
  },
  {
    q: 'Which locations do you serve?',
    a: 'We provide digital marketing services in Chennai, Coimbatore and across Tamil Nadu.',
  },
  {
    q: 'How much do your digital marketing services cost?',
    a: 'Our pricing depends on your business requirements, marketing objectives, selected services and campaign scope. Contact us for a customised quotation.',
  },
  {
    q: 'How long does it take to see results?',
    a: 'Results depend on your industry, competition, budget and marketing strategy. Paid advertising can generate enquiries relatively quickly, while SEO and organic brand growth require consistent effort over time.',
  },
  {
    q: 'Can I choose individual digital marketing services?',
    a: 'Yes. You can choose individual services or a complete digital marketing solution based on your business requirements.',
  },
  {
    q: 'Do you provide performance reports?',
    a: 'Our approach includes performance monitoring and communication to help you understand how your digital marketing activities are progressing.',
  },
  {
    q: 'Do you guarantee Google rankings or sales?',
    a: 'No agency can guarantee specific Google rankings, sales or advertising results. We focus on strategic planning, continuous optimisation and measurable improvements.',
  },
  {
    q: 'How do I get started?',
    a: "Simply connect with us on WhatsApp, share your business requirements and we'll discuss the right digital marketing solutions for your business.",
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
    <SmoothSection id="faq" className="fluid-section bg-[#F32E35] text-[#08070B] border-t border-[#2A2738] overflow-x-clip">
      <div ref={sectionRef} className="fluid-container">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Left Heading & CTA (Preserved 2-col on md+) */}
          <div className="md:col-span-4 md:sticky md:top-24 space-y-4 sm:space-y-5">
            <p className="fluid-label font-semibold uppercase text-[#08070B]">
              FAQ
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#08070B]">
              <SplitTextReveal text="Frequently Asked Questions" />
            </h2>
            <BlurSharpReveal>
              <p className="text-[#08070B] fluid-body">
                Clear answers about our digital marketing workflow, pricing, timelines,
                and how we partner with businesses across Tamil Nadu.
              </p>
            </BlurSharpReveal>
            <div className="pt-1">
              <MagneticButton
                as="a"
                variant="secondary"
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg fluid-body-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#08070B] focus-visible:outline-offset-2"
              >
                <span>Ask Your Question</span>
                <ArrowRight className="w-4 h-4 text-[#8B8DF2] shrink-0" />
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
                      ? 'border-[#4E50DE] bg-[#08070B]'
                      : 'border-[#2A2738] bg-[#111017] hover:border-[#4E50DE]/70'
                  }`}
                >
                  <button
                    type="button"
                    id={`faq-trigger-${idx}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4E50DE] focus-visible:outline-offset-2 rounded-xl"
                  >
                    <span className="font-display font-semibold fluid-body-lg text-[#FEFEFE]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#F32E35] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[#8B8DF2]' : ''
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
                        <p className="px-4 sm:px-6 pb-4 sm:pb-5 fluid-body-sm text-[#B4B2C2]">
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
