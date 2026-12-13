import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { MagneticButton } from './MotionPrimitives';
import { MOTION } from '../constants/motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const navLinks = [
  { label: 'About', href: '#about', num: '01' },
  { label: 'Services', href: '#services', num: '02' },
  { label: 'Process', href: '#process', num: '03' },
  { label: 'Portfolio', href: '#portfolio', num: '04' },
  { label: 'FAQ', href: '#faq', num: '05' },
  { label: 'Contact', href: '#contact', num: '06' },
];

export default function Navbar({ onMobileOpenChange }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    onMobileOpenChange?.(mobileOpen);
  }, [mobileOpen, onMobileOpenChange]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const handlePointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileOpen]);

  return (
    <motion.header
      ref={headerRef}
      initial={reducedMotion ? false : { y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: MOTION.durations.base, ease: MOTION.ease.framer }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#08070B]/95 backdrop-blur-md border-b border-[#2A2738] py-3'
          : 'bg-transparent py-4 sm:py-5'
      }`}
    >
      <div className="fluid-container flex items-center justify-between">
        <a
          href="#"
          className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-[#4E50DE] focus-visible:outline-offset-4 rounded-lg"
        >
          <span className="w-9 h-9 rounded-lg bg-[#111017] border border-[#F32E35] flex items-center justify-center font-display font-bold text-[#FEFEFE] text-sm tracking-tight group-hover:border-[#4E50DE] transition-colors">
            DE
          </span>
          <div className="leading-tight">
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#FEFEFE] block">
              DIGITAL EYES<span className="text-[#F32E35]">.</span>
            </span>
            <span className="text-[10px] tracking-[0.16em] uppercase text-[#B4B2C2] hidden sm:block">
              See Beyond. Grow Beyond.
            </span>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#B4B2C2] hover:text-[#FEFEFE] transition-colors relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#F32E35] hover:after:w-full after:transition-all after:duration-300 focus-visible:outline-2 focus-visible:outline-[#4E50DE] focus-visible:outline-offset-4 rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <MagneticButton
            as="a"
            variant="primary"
            href="#contact"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#FEFEFE] focus-visible:outline-offset-2"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Let&apos;s Talk on WhatsApp</span>
          </MagneticButton>
        </div>

        {/* Morphing 2-Line Architectural Hamburger Button (44x44 tap target) */}
        <button
          ref={toggleBtnRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden w-11 h-11 -mr-2 flex flex-col items-center justify-center gap-1.5 text-[#FEFEFE] focus-visible:outline-2 focus-visible:outline-[#4E50DE] rounded-lg cursor-pointer"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
        >
          <span
            className={`w-6 h-[1.5px] bg-[#FEFEFE] transition-transform duration-300 origin-center ${
              mobileOpen ? 'translate-y-[4px] rotate-45' : ''
            }`}
          />
          <span
            className={`w-6 h-[1.5px] bg-[#F32E35] transition-transform duration-300 origin-center ${
              mobileOpen ? '-translate-y-[3.5px] -rotate-45 bg-[#FEFEFE]' : ''
            }`}
          />
        </button>
      </div>

      {/* Composed Full-Screen Editorial Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reducedMotion ? 0 : MOTION.durations.fast, ease: MOTION.ease.framer }}
            className="lg:hidden overflow-hidden bg-[#08070B] border-t border-[#2A2738]"
          >
            <div className="px-5 py-6 flex flex-col justify-between min-h-[calc(100dvh-68px)] max-h-[calc(100dvh-68px)] overflow-y-auto">
              <div className="divide-y divide-[#2A2738] border-b border-[#2A2738]">
                {navLinks.map((link, idx) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    initial={reducedMotion ? false : { x: -12, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: MOTION.durations.fast, delay: reducedMotion ? 0 : idx * MOTION.stagger.tight }}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between py-4 min-h-[52px] text-lg font-display font-semibold text-[#FEFEFE] active:text-[#F32E35] transition-colors"
                  >
                    <span>{link.label}</span>
                    <span className="text-xs font-medium text-[#8B8DF2] tabular-nums">
                      {link.num}
                    </span>
                  </motion.a>
                ))}
              </div>

              <div className="pt-6 pb-4 space-y-4">
                <p className="text-xs text-[#B4B2C2]">
                  Serving Chennai, Coimbatore &amp; Across Tamil Nadu.
                </p>
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary-gradient inline-flex items-center justify-center w-full gap-2 px-5 py-3.5 rounded-lg text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Let&apos;s Talk on WhatsApp</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
