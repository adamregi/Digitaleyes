import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { SmoothSection, WavyText } from './MotionPrimitives';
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
      gsap.set(items, { opacity: 0, y: 18 });
      ScrollTrigger.batch(items, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <SmoothSection id="faq" className="py-16 sm:py-24 lg:py-32 bg-[#0B1426] border-t border-[#EEF2F6]/15 overflow-x-clip">
      <div ref={sectionRef} className="max-w-7xl mx-auto px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Left Heading & CTA */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3DF5A6] block">
              FAQ
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#EEF2F6] tracking-tight leading-[1.12]">
              <WavyText text="Frequently Asked Questions" />
            </h2>
            <p className="text-[#EEF2F6]/80 text-base leading-relaxed">
              Clear answers about our digital marketing workflow, pricing, timelines,
              and how we partner with businesses across Tamil Nadu.
            </p>
            <div className="pt-1">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] text-sm font-semibold transition-all shadow-[0_0_20px_rgba(61,245,166,0.32)] hover:shadow-[0_0_28px_rgba(61,245,166,0.55)] focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
              >
                Ask Your Question
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Accordion List */}
          <div ref={listRef} className="lg:col-span-8 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className={`faq-item rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-[#3DF5A6] bg-[#EEF2F6]/[0.08]'
                      : 'border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.04] hover:border-[#EEF2F6]/40'
                  }`}
                >
                  <button
                    type="button"
                    id={`faq-trigger-${idx}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2 rounded-2xl"
                  >
                    <span className="font-display font-semibold text-base sm:text-lg text-[#EEF2F6]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#3DF5A6] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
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
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="px-4 sm:px-6 pb-4 sm:pb-5 text-sm sm:text-base text-[#EEF2F6]/80 leading-relaxed">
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
