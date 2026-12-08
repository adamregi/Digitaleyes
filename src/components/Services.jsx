import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
} from 'lucide-react';
import {
  BounceText,
  ScrollScrubHighlight,
  SmoothSection,
  SplitTextReveal,
  SpotlightTiltCard,
} from './MotionPrimitives';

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
  const [activeSlide, setActiveSlide] = useState(0);
  const [scrollState, setScrollState] = useState({ canPrev: false, canNext: true });
  const gridRef = useRef(null);

  const filteredServices = useMemo(() => {
    if (activeCategory === 'All') return services;
    return services.filter((s) => s.categories.includes(activeCategory));
  }, [activeCategory]);

  const updateScrollMetrics = useCallback(() => {
    const el = gridRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const canPrev = el.scrollLeft > 4;
    const canNext = el.scrollLeft < maxScroll - 4;
    setScrollState((prev) =>
      prev.canPrev === canPrev && prev.canNext === canNext
        ? prev
        : { canPrev, canNext }
    );

    if (filteredServices.length <= 1 || maxScroll <= 4) {
      setActiveSlide(0);
      return;
    }

    if (el.scrollLeft >= maxScroll - 4) {
      setActiveSlide(filteredServices.length - 1);
      return;
    }

    const firstCard = el.firstElementChild;
    if (!firstCard) return;
    const computed = window.getComputedStyle(el);
    const gap = parseFloat(computed.columnGap || computed.gap || '16') || 16;
    const cardStep = firstCard.getBoundingClientRect().width + gap;
    if (cardStep > 0) {
      const ratioIndex = Math.round(
        (el.scrollLeft / maxScroll) * (filteredServices.length - 1)
      );
      const stepIndex = Math.round(el.scrollLeft / cardStep);
      const fitsMultiple = el.clientWidth > cardStep * 1.5;
      const nextIndex = fitsMultiple ? ratioIndex : stepIndex;
      setActiveSlide(Math.max(0, Math.min(filteredServices.length - 1, nextIndex)));
    }
  }, [filteredServices.length]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(updateScrollMetrics);
    window.addEventListener('resize', updateScrollMetrics);

    const el = gridRef.current;
    let resizeObserver;
    if (el && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateScrollMetrics);
      resizeObserver.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateScrollMetrics);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [updateScrollMetrics]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return undefined;

    const handleWheel = (e) => {
      if (e.shiftKey && Math.abs(e.deltaY) > 0 && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const handleSelectCategory = (categoryId) => {
    setActiveCategory(categoryId);
    setHasFiltered(true);
    setActiveSlide(0);
    if (gridRef.current) {
      gridRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const handleTrackScroll = useCallback(() => {
    updateScrollMetrics();
  }, [updateScrollMetrics]);

  const scrollByCard = (direction) => {
    const el = gridRef.current;
    if (!el || !el.firstElementChild) return;
    const computed = window.getComputedStyle(el);
    const gap = parseFloat(computed.columnGap || computed.gap || '16') || 16;
    const cardStep = el.firstElementChild.getBoundingClientRect().width + gap;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: direction * cardStep,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const progressPercent =
    filteredServices.length > 1
      ? Math.round(((activeSlide + 1) / filteredServices.length) * 100)
      : 100;

  return (
    <SmoothSection
      id="services"
      className="py-16 sm:py-24 lg:py-32 bg-[#0B1426] border-t border-[#EEF2F6]/15 relative overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 space-y-8 sm:space-y-10">
        {/* Full-Width Editorial Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 lg:gap-10">
          <div className="max-w-2xl space-y-4 min-w-0">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3DF5A6] block">
              Our Services
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#EEF2F6] tracking-tight leading-[1.12]">
              <SplitTextReveal text="Everything You Need to" />{' '}
              <BounceText text="Grow Digitally." className="text-[#3DF5A6]" />
            </h2>
            <p className="text-[#EEF2F6]/80 text-base sm:text-lg leading-relaxed">
              <ScrollScrubHighlight
                text="Powerful strategies. Creative solutions. Meaningful results."
                accentStartIndex={4}
                className="font-semibold"
              />{' '}
              Discover our complete range of digital marketing services designed to
              strengthen your brand, increase visibility and generate business
              opportunities.
            </p>
          </div>

          <div className="lg:max-w-sm w-full shrink-0 p-4 sm:p-5 rounded-2xl border border-[#EEF2F6]/20 bg-[#EEF2F6]/[0.05] space-y-3.5">
            <div className="space-y-1">
              <span className="font-display text-sm font-bold text-[#3DF5A6] block">
                13 Specialised Services
              </span>
              <p className="text-xs sm:text-sm text-[#EEF2F6]/75 leading-relaxed">
                Choose a single capability or combine multiple channels into one unified growth engine.
              </p>
            </div>
            <a
              href="#contact"
              onClick={(e) => {
                if (onSelectService) {
                  e.preventDefault();
                  onSelectService();
                }
              }}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] text-sm font-semibold transition-all shadow-[0_0_20px_rgba(61,245,166,0.32)] hover:shadow-[0_0_28px_rgba(61,245,166,0.55)] focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
            >
              Find the Right Solution
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Controls Row: Category Filter Tabs + Horizontal Scroll Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Accessible Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter services by category"
            className="flex flex-wrap gap-2"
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
                  className={`px-3.5 py-2 rounded-full text-xs sm:text-sm border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2 ${
                    isActive
                      ? 'bg-[#3DF5A6] text-[#0B1426] border-[#3DF5A6] font-semibold shadow-[0_0_18px_rgba(61,245,166,0.32)]'
                      : 'bg-[#EEF2F6]/[0.05] text-[#EEF2F6]/85 border-[#EEF2F6]/20 hover:border-[#3DF5A6]/60 hover:text-[#EEF2F6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal Controls, Counter & Progress Bar (Mobile + Desktop) */}
          <div className="flex items-center justify-between lg:justify-end gap-4 w-full lg:w-auto shrink-0">
            {/* Mobile / Tablet Counter & Progress Bar */}
            <div className="lg:hidden flex-1 min-w-0 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#EEF2F6]/80 gap-2">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <MoveHorizontal className="w-3.5 h-3.5 text-[#3DF5A6] shrink-0" />
                  <span className="truncate">
                    Swipe to explore • {filteredServices.length}{' '}
                    {filteredServices.length === 1 ? 'service' : 'services'}
                  </span>
                </span>
                <span className="font-display font-semibold text-[#3DF5A6] tabular-nums shrink-0">
                  {activeSlide + 1} / {filteredServices.length}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-[#EEF2F6]/15 overflow-hidden">
                <div
                  className="h-full bg-[#3DF5A6] transition-all duration-300 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Desktop Counter & Progress Bar */}
            <div className="hidden lg:flex items-center gap-3">
              <span className="font-display text-xs font-semibold text-[#3DF5A6] tabular-nums whitespace-nowrap">
                {activeSlide + 1} / {filteredServices.length}
              </span>
              <div className="w-28 h-1.5 rounded-full bg-[#EEF2F6]/15 overflow-hidden">
                <div
                  className="h-full bg-[#3DF5A6] transition-all duration-300 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Prev / Next Arrow Buttons (visible on desktop AND mobile) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Previous service"
                onClick={() => scrollByCard(-1)}
                disabled={!scrollState.canPrev}
                className="w-10 h-10 rounded-full border border-[#EEF2F6]/20 bg-[#EEF2F6]/[0.05] text-[#EEF2F6] flex items-center justify-center transition-all cursor-pointer hover:border-[#3DF5A6] hover:text-[#3DF5A6] hover:bg-[#3DF5A6]/10 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-[#EEF2F6]/20 disabled:hover:text-[#EEF2F6] disabled:hover:bg-[#EEF2F6]/[0.05] focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next service"
                onClick={() => scrollByCard(1)}
                disabled={!scrollState.canNext}
                className="w-10 h-10 rounded-full border border-[#EEF2F6]/20 bg-[#EEF2F6]/[0.05] text-[#EEF2F6] flex items-center justify-center transition-all cursor-pointer hover:border-[#3DF5A6] hover:text-[#3DF5A6] hover:bg-[#3DF5A6]/10 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-[#EEF2F6]/20 disabled:hover:text-[#EEF2F6] disabled:hover:bg-[#EEF2F6]/[0.05] focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width Horizontal Scroll Track */}
        <div
          id="services-panel"
          role="tabpanel"
          aria-label={`${activeCategory} services`}
          className="min-w-0 w-full"
        >
          <div
            ref={gridRef}
            onScroll={handleTrackScroll}
            className="services-track grid no-scrollbar overflow-x-auto snap-x snap-mandatory gap-4 sm:gap-5 pb-4"
          >
            {filteredServices.map((service) => {
              const Icon = service.icon;
              return (
                <SpotlightTiltCard
                  key={service.title}
                  skipScrollReveal={hasFiltered}
                  className="service-card rounded-2xl border border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.04] p-5 sm:p-7 hover:border-[#3DF5A6] hover:bg-[#EEF2F6]/[0.08] transition-colors duration-300 flex flex-col justify-between shrink-0 w-[84vw] max-w-[340px] sm:w-[340px] lg:w-[370px] min-h-[340px] snap-start"
                >
                  <div className="absolute -right-12 -top-12 w-36 h-36 bg-[#3DF5A6]/15 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-[#EEF2F6]/10 border border-[#EEF2F6]/20 flex items-center justify-center text-[#3DF5A6] group-hover:bg-[#3DF5A6] group-hover:border-[#3DF5A6] group-hover:text-[#0B1426] transition-colors duration-300">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="font-display text-xs font-bold px-3 py-1 rounded-full border border-[#EEF2F6]/20 text-[#EEF2F6]/85 group-hover:border-[#3DF5A6]/70 group-hover:text-[#3DF5A6] transition-colors">
                        {service.num}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#EEF2F6] mb-3">
                      {service.title}
                    </h3>

                    <p className="text-sm text-[#EEF2F6]/75 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-7 pt-4 border-t border-[#EEF2F6]/15 flex items-center justify-between relative z-10">
                    <a
                      href="#contact"
                      onClick={(e) => {
                        if (onSelectService) {
                          e.preventDefault();
                          onSelectService(service.title);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#EEF2F6]/85 group-hover:text-[#EEF2F6] transition-colors focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2 rounded"
                    >
                      Find the Right Solution
                      <ArrowUpRight className="w-4 h-4 text-[#3DF5A6] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                  </div>
                </SpotlightTiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </SmoothSection>
  );
}
