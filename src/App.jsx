import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollProgressBar } from './components/MotionPrimitives';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Process from './components/Process';
import IndustriesAndPortfolio from './components/IndustriesAndPortfolio';
import FAQ from './components/FAQ';
import ContactWhatsApp from './components/ContactWhatsApp';
import Footer from './components/Footer';
import MobileStickyBar from './components/MobileStickyBar';
import { SERVICE_OPTIONS, captureLeadAttribution } from './constants/services';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [selectedService, setSelectedService] = useState(SERVICE_OPTIONS[0]);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lenisRef = useRef(null);

  const scrollToTarget = useCallback((selector) => {
    const targetEl = document.querySelector(selector);
    if (!targetEl) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenisRef.current && !reducedMotion) {
      lenisRef.current.scrollTo(targetEl, { offset: -72 });
    } else {
      const top = targetEl.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    }
  }, []);

  const handleSelectService = useCallback(
    (serviceTitle) => {
      if (serviceTitle && SERVICE_OPTIONS.includes(serviceTitle)) {
        setSelectedService(serviceTitle);
      }
      scrollToTarget('#contact');
      setFocusTrigger((prev) => prev + 1);
    },
    [scrollToTarget]
  );

  useEffect(() => {
    captureLeadAttribution();
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis = null;
    let tickerCallback = null;
    let refreshTimer = null;

    const startLenis = () => {
      if (lenis || mediaQuery.matches) return;
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', ScrollTrigger.update);

      tickerCallback = (time) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    };

    const stopLenis = () => {
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
        tickerCallback = null;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      lenisRef.current = null;
    };

    const ctx = gsap.context(() => {
      startLenis();

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          ScrollTrigger.refresh();
        });
      }
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 250);
    });

    const handleMotionChange = () => {
      if (mediaQuery.matches) {
        stopLenis();
      } else {
        startLenis();
      }
      ScrollTrigger.refresh();
    };

    mediaQuery.addEventListener('change', handleMotionChange);

    const handleAnchorClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link || e.defaultPrevented) return;
      const hash = link.getAttribute('href');
      if (hash && hash.length > 1) {
        const targetEl = document.querySelector(hash);
        if (targetEl) {
          e.preventDefault();
          scrollToTarget(hash);
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
      }
      stopLenis();
      mediaQuery.removeEventListener('change', handleMotionChange);
      document.removeEventListener('click', handleAnchorClick);
      ctx.revert();
    };
  }, [scrollToTarget]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#08070B] text-[#FEFEFE] selection:bg-[#4E50DE] selection:text-[#FEFEFE]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#4E50DE] focus:text-[#FEFEFE] focus:font-semibold"
        >
          Skip to main content
        </a>
        <ScrollProgressBar />
        <Navbar onMobileOpenChange={setMobileMenuOpen} />
        <main id="main-content">
          <Hero />
          <About />
          <Services onSelectService={handleSelectService} />
          <Process />
          <IndustriesAndPortfolio />
          <FAQ />
          <ContactWhatsApp
            selectedService={selectedService}
            onServiceChange={setSelectedService}
            focusTrigger={focusTrigger}
          />
        </main>
        <Footer />
        <MobileStickyBar
          selectedService={selectedService}
          onServiceChange={setSelectedService}
          onGetQuote={handleSelectService}
          isMobileMenuOpen={mobileMenuOpen}
        />
      </div>
    </MotionConfig>
  );
}
