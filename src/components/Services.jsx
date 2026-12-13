import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Search,
  Megaphone,
  MousePointerClick,
  Share2,
  Code2,
  ShoppingBag,
  Target,
  Video,
  UserCheck,
  Palette,
  Bot,
  Smartphone,
  ArrowUpRight,
  ArrowRight,
  MoveHorizontal,
} from 'lucide-react';
import {
  BlurSharpReveal,
  MagneticButton,
  ScrollScrubHighlight,
  SplitTextReveal,
  SpotlightTiltCard,
} from './MotionPrimitives';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_TABS = [
  { id: 'All', label: 'All (13)' },
  { id: 'Growth & Ads', label: 'Growth & Ads' },
  { id: 'Web & Mobile', label: 'Web & Mobile' },
  { id: 'Branding & Video', label: 'Branding & Video' },
  { id: 'AI & Automation', label: 'AI & Automation' },
];

const services = [
  {
    num: '01',
    title: 'Local SEO & Google Business Profile',
    description:
      'Be visible where your customers are searching. Improve your local search visibility, strengthen your Google Business Profile and attract more relevant local enquiries.',
    icon: MapPin,
    categories: ['Growth & Ads'],
    featured: true,
  },
  {
    num: '02',
    title: 'Search Engine Optimisation (SEO)',
    description:
      'Get discovered by the right audience. Our strategic SEO solutions help improve search engine visibility, attract organic traffic and build long-term online authority.',
    icon: Search,
    categories: ['Growth & Ads'],
  },
  {
    num: '03',
    title: 'Meta Ads – Facebook & Instagram Advertising',
    description:
      'Turn scrolling into business opportunities. Reach your ideal customers with targeted advertising campaigns, compelling creatives and performance-focused strategies designed to generate quality leads.',
    icon: Megaphone,
    categories: ['Growth & Ads'],
  },
  {
    num: '04',
    title: 'Google Ads',
    description:
      'Connect with customers actively searching for your products and services. We create and optimise targeted Google Ads campaigns to maximise the value of your advertising investment.',
    icon: MousePointerClick,
    categories: ['Growth & Ads'],
  },
  {
    num: '05',
    title: 'Social Media Management',
    description:
      'Build a brand that people remember. From content planning and creative design to publishing and audience engagement, we help your business maintain a strong and consistent social media presence.',
    icon: Share2,
    categories: ['Branding & Video'],
  },
  {
    num: '06',
    title: 'Website Design & Development',
    description:
      'Your website is your digital first impression. We create modern, responsive, user-friendly and conversion-focused websites that represent your brand and encourage visitors to take action.',
    icon: Code2,
    categories: ['Web & Mobile'],
    featured: true,
  },
  {
    num: '07',
    title: 'E-commerce Website Development',
    description:
      'Transform your business into an online shopping destination. We develop professional e-commerce websites with seamless navigation, engaging product displays and user-friendly shopping experiences.',
    icon: ShoppingBag,
    categories: ['Web & Mobile'],
  },
  {
    num: '08',
    title: 'Lead Generation',
    description:
      'More than just leads — meaningful business opportunities. We combine targeted advertising, optimised lead forms and conversion-focused strategies to connect your business with relevant potential customers.',
    icon: Target,
    categories: ['Growth & Ads'],
  },
  {
    num: '09',
    title: 'Video Editing & AI Video Creation',
    description:
      'Bring your brand to life through powerful visual storytelling. From engaging social media reels and promotional videos to cinematic AI-generated commercials, we create content designed to capture attention.',
    icon: Video,
    categories: ['Branding & Video', 'AI & Automation'],
    featured: true,
  },
  {
    num: '10',
    title: 'Personal Branding',
    description:
      'Turn your expertise into a powerful personal brand. We help entrepreneurs, professionals and business leaders establish credibility, build authority and connect with their target audience through strategic content.',
    icon: UserCheck,
    categories: ['Branding & Video'],
  },
  {
    num: '11',
    title: 'Graphic Design',
    description:
      'Make your brand impossible to overlook. We create professional social media creatives, promotional posters, advertising designs and compelling visual content that reflects your brand identity.',
    icon: Palette,
    categories: ['Branding & Video'],
  },
  {
    num: '12',
    title: 'AI Chatbot and AI Agent for Business Support',
    description:
      '24/7 custom-trained AI chatbots and autonomous agents integrated into your website and WhatsApp to qualify leads, answer queries, and automate customer support.',
    icon: Bot,
    categories: ['AI & Automation'],
    featured: true,
  },
  {
    num: '13',
    title: 'Mobile App Development',
    description:
      'High-performance iOS and Android mobile applications engineered with intuitive UX, seamless API integrations, and scalable architecture for growing businesses.',
    icon: Smartphone,
    categories: ['Web & Mobile'],
  },
];

export default function Services({ onSelectService }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [hasFiltered, setHasFiltered] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const sectionRef = useRef(null);
  const viewportWrapRef = useRef(null);
  const trackRef = useRef(null);
  const stRef = useRef(null);
  const shouldSnapStartRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();

  const filteredServices = useMemo(() => {
    if (activeCategory === 'All') return services;
    return services.filter((s) => s.categories.includes(activeCategory));
  }, [activeCategory]);

  const getMaxScroll = useCallback(() => {
    const track = trackRef.current;
    const wrap = viewportWrapRef.current;
    if (!track || !wrap) return 0;
    return Math.max(0, track.scrollWidth - wrap.clientWidth);
  }, []);

  // GSAP ScrollTrigger Pinned Horizontal Scroll Journey
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const trackEl = trackRef.current;
    const wrapEl = viewportWrapRef.current;
    if (!sectionEl || !trackEl || !wrapEl) return undefined;

    if (reducedMotion) {
      gsap.set(trackEl, { x: 0, clearProps: 'transform' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      const tween = gsap.to(trackEl, {
        x: () => -getMaxScroll(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionEl,
          pin: true,
          anticipatePin: 1,
          scrub: 0.55,
          invalidateOnRefresh: true,
          start: 'top top',
          end: () => `+=${Math.max(0, getMaxScroll())}`,
          onUpdate: (self) => {
            const p = Math.max(0, Math.min(1, self.progress));
            setScrollProgress(p);
            const idx = Math.min(
              filteredServices.length - 1,
              Math.round(p * Math.max(0, filteredServices.length - 1))
            );
            setActiveSlide(idx);
          },
        },
      });

      stRef.current = tween.scrollTrigger;
    }, sectionRef);

    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (shouldSnapStartRef.current && stRef.current) {
        shouldSnapStartRef.current = false;
        window.scrollTo({ top: stRef.current.start, behavior: 'auto' });
      }
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
      stRef.current = null;
      ctx.revert();
    };
  }, [filteredServices.length, getMaxScroll, reducedMotion]);

  // Method B: Direct Horizontal Touch Interaction (synchronized with ScrollTrigger so vertical & horizontal never fight)
  useEffect(() => {
    const wrapEl = viewportWrapRef.current;
    if (!wrapEl || reducedMotion) return undefined;

    let startX = 0;
    let startY = 0;
    let startScrollY = 0;
    let lockedAxis = null; // 'x' | 'y' | null

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startScrollY = window.scrollY;
      lockedAxis = null;
    };

    const onTouchMove = (e) => {
      if (e.touches.length !== 1) return;
      const st = stRef.current;
      const maxX = getMaxScroll();
      if (!st || maxX <= 0) return;

      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;

      if (!lockedAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        lockedAxis = Math.abs(dx) > Math.abs(dy) * 1.1 ? 'x' : 'y';
      }

      if (lockedAxis === 'x') {
        e.preventDefault();
        const targetScroll = Math.max(
          st.start,
          Math.min(st.end, startScrollY - dx * 1.25)
        );
        window.scrollTo({ top: targetScroll, behavior: 'auto' });
      }
    };

    const onTouchEnd = () => {
      lockedAxis = null;
    };

    wrapEl.addEventListener('touchstart', onTouchStart, { passive: true });
    wrapEl.addEventListener('touchmove', onTouchMove, { passive: false });
    wrapEl.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      wrapEl.removeEventListener('touchstart', onTouchStart);
      wrapEl.removeEventListener('touchmove', onTouchMove);
      wrapEl.removeEventListener('touchend', onTouchEnd);
    };
  }, [getMaxScroll, reducedMotion]);

  // Fallback native horizontal scroll handler when reducedMotion is enabled
  const handleReducedScroll = () => {
    if (!reducedMotion) return;
    const wrap = viewportWrapRef.current;
    if (!wrap) return;
    const max = Math.max(1, wrap.scrollWidth - wrap.clientWidth);
    const p = Math.max(0, Math.min(1, wrap.scrollLeft / max));
    setScrollProgress(p);
    const idx = Math.min(
      filteredServices.length - 1,
      Math.round(p * Math.max(0, filteredServices.length - 1))
    );
    setActiveSlide(idx);
  };

  const handleSelectCategory = (categoryId) => {
    setActiveCategory(categoryId);
    setHasFiltered(true);
    setActiveSlide(0);
    setScrollProgress(0);
    if (reducedMotion && viewportWrapRef.current) {
      viewportWrapRef.current.scrollTo({ left: 0, behavior: 'auto' });
    } else if (stRef.current) {
      shouldSnapStartRef.current = true;
      window.scrollTo({ top: stRef.current.start, behavior: 'auto' });
    }
  };

  const progressWidth = `${Math.max(
    Math.round((1 / Math.max(1, filteredServices.length)) * 100),
    Math.round(scrollProgress * 100)
  )}%`;

  return (
    <section
      ref={sectionRef}
      id="services"
      className="pt-[70px] pb-4 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20 bg-[#111017] text-[#FEFEFE] border-t border-[#2A2738] relative overflow-x-clip"
    >
      <div className="fluid-container space-y-2 sm:space-y-6">
        {/* Editorial Header Row (Preserves desktop 2-col proportion on md+) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 sm:gap-4 lg:gap-10 items-end">
          <div className="md:col-span-7 space-y-1 sm:space-y-2.5">
            <p className="fluid-label font-semibold uppercase text-[#F32E35]">
              Our Services
            </p>
            <h2 className="font-display fluid-section-title font-bold text-[#FEFEFE]">
              <SplitTextReveal text="Everything You Need to" />{' '}
              <span className="text-[#F32E35]">Grow Digitally.</span>
            </h2>
            <BlurSharpReveal>
              <p className="text-[#B4B2C2] fluid-body-sm sm:text-base lg:text-lg max-w-2xl leading-snug sm:leading-relaxed">
                <ScrollScrubHighlight
                  text="Powerful strategies. Creative solutions. Meaningful results."
                  accentStartIndex={4}
                  variant="dark"
                  className="font-semibold"
                />{' '}
                Discover our complete range of digital marketing services designed to
                strengthen your brand, increase visibility and generate business
                opportunities.
              </p>
            </BlurSharpReveal>
          </div>

          <div className="md:col-span-5 flex flex-row md:flex-col items-center md:items-end justify-between gap-2.5 sm:gap-3.5">
            <div className="py-1.5 sm:py-2.5 pl-3 sm:pl-4 border-l-2 border-[#4E50DE] space-y-0.5 flex-1 min-w-0 md:flex-none md:w-full md:max-w-sm">
              <span className="font-display fluid-body-sm font-bold text-[#8B8DF2] block">
                13 Specialised Services
              </span>
              <p className="text-[11px] sm:text-sm text-[#B4B2C2] leading-snug">
                Choose a single capability or combine multiple channels into one unified growth engine.
              </p>
            </div>

            <MagneticButton
              as="a"
              variant="primary"
              href="#contact"
              onClick={(e) => {
                if (onSelectService) {
                  e.preventDefault();
                  onSelectService();
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#FEFEFE] focus-visible:outline-offset-2 shrink-0"
            >
              <span>Find the Right Solution</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FEFEFE] shrink-0" />
            </MagneticButton>
          </div>
        </div>

        {/* Category Filter Tabs + Minimal Progress Indicator */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-4 pt-2 sm:pt-4 border-t border-[#2A2738]">
          <div
            role="tablist"
            aria-label="Filter services by category"
            className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 sm:gap-2 pb-0.5"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`service-tab-${tab.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  aria-selected={isActive}
                  aria-controls="services-panel"
                  onClick={() => handleSelectCategory(tab.id)}
                  className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-sm border transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4E50DE] focus-visible:outline-offset-2 ${
                    isActive
                      ? 'bg-[#4E50DE] text-[#FEFEFE] border-[#4E50DE] font-semibold'
                      : 'bg-[#181622] text-[#FEFEFE] border-[#2A2738] hover:border-[#F32E35]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#B4B2C2]">
              <MoveHorizontal className="w-3.5 h-3.5 text-[#F32E35]" />
              <span className="lg:hidden">Swipe or scroll</span>
              <span className="hidden lg:inline">Scroll to explore</span>
            </span>

            <span className="font-display text-xs font-semibold text-[#8B8DF2] tabular-nums shrink-0">
              {String(activeSlide + 1).padStart(2, '0')} / {String(filteredServices.length).padStart(2, '0')}
            </span>

            <div
              aria-hidden="true"
              className="h-1.5 w-28 sm:w-36 rounded-full bg-[#2A2738] overflow-hidden shrink-0"
            >
              <div
                className="h-full bg-[#4E50DE] transition-[width] duration-150 rounded-full"
                style={{ width: progressWidth }}
              />
            </div>
          </div>
        </div>

        {/* Pinned Horizontal Scroll Track */}
        <div
          id="services-panel"
          ref={viewportWrapRef}
          onScroll={handleReducedScroll}
          role="tabpanel"
          aria-label={`${activeCategory} services`}
          style={{ touchAction: reducedMotion ? 'auto' : 'pan-y' }}
          className={`min-w-0 w-full ${
            reducedMotion ? 'overflow-x-auto no-scrollbar' : 'overflow-hidden'
          }`}
        >
          <div
            ref={trackRef}
            className="services-track grid gap-3.5 sm:gap-5 pb-1.5 w-max"
          >
            {filteredServices.map((service) => {
              const Icon = service.icon;
              const isFeatured = Boolean(service.featured);
              return (
                <SpotlightTiltCard
                  key={service.title}
                  skipScrollReveal={hasFiltered || !reducedMotion}
                  variant={isFeatured ? 'light' : 'dark'}
                  className={`service-card rounded-xl border p-4 sm:p-6 lg:p-7 transition-colors duration-200 flex flex-col justify-between shrink-0 w-[82vw] max-w-[330px] sm:w-[340px] lg:w-[390px] min-h-[210px] sm:min-h-[300px] ${
                    isFeatured
                      ? 'bg-[#F32E35] text-[#08070B] border-[#F32E35]'
                      : 'bg-[#181622] text-[#FEFEFE] border-[#2A2738] hover:border-[#F32E35]'
                  }`}
                >
                  <div className="relative z-10">
                    <div
                      className={`flex items-center justify-between mb-3 sm:mb-5 pb-2.5 sm:pb-4 border-b ${
                        isFeatured ? 'border-[#08070B]/20' : 'border-[#2A2738]'
                      }`}
                    >
                      <div className="inline-flex items-center gap-2.5 sm:gap-3">
                        <div
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg border flex items-center justify-center transition-colors duration-200 ${
                            isFeatured
                              ? 'bg-[#08070B] border-[#08070B] text-[#F32E35]'
                              : 'bg-[#111017] border-[#2A2738] text-[#F32E35] group-hover:bg-[#4E50DE] group-hover:border-[#4E50DE] group-hover:text-[#FEFEFE]'
                          }`}
                        >
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                        <span
                          className={`font-display text-xs font-bold px-2.5 py-0.5 rounded tabular-nums ${
                            isFeatured
                              ? 'bg-[#4E50DE] text-[#FEFEFE]'
                              : 'bg-[#111017] text-[#8B8DF2]'
                          }`}
                        >
                          {service.num}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-medium ${
                          isFeatured ? 'text-[#08070B]' : 'text-[#B4B2C2]'
                        }`}
                      >
                        {service.categories[0]}
                      </span>
                    </div>

                    <h3
                      className={`font-display fluid-card-title font-semibold mb-1.5 sm:mb-3 ${
                        isFeatured ? 'text-[#08070B]' : 'text-[#FEFEFE]'
                      }`}
                    >
                      {service.title}
                    </h3>

                    <p
                      className={`fluid-body-sm ${
                        isFeatured ? 'text-[#08070B]' : 'text-[#B4B2C2]'
                      }`}
                    >
                      {service.description}
                    </p>
                  </div>

                  <div
                    className={`mt-3.5 sm:mt-6 pt-3 sm:pt-4 border-t flex items-center justify-between relative z-10 ${
                      isFeatured ? 'border-[#08070B]/20' : 'border-[#2A2738]'
                    }`}
                  >
                    <a
                      href="#contact"
                      onClick={(e) => {
                        if (onSelectService) {
                          e.preventDefault();
                          onSelectService(service.title);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 rounded ${
                        isFeatured
                          ? 'text-[#08070B] hover:text-[#181622] focus-visible:outline-[#08070B]'
                          : 'text-[#8B8DF2] group-hover:text-[#FEFEFE] focus-visible:outline-[#4E50DE]'
                      }`}
                    >
                      Find the Right Solution
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                  </div>
                </SpotlightTiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
