import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, MessageCircle } from 'lucide-react';

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ onMobileOpenChange }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef(null);
  const toggleBtnRef = useRef(null);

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
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0B1426]/90 backdrop-blur-xl border-b border-[#EEF2F6]/15 py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 flex items-center justify-between">
        <a
          href="#"
          className="flex items-center gap-2.5 group focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-4 rounded-lg"
        >
          <span className="w-9 h-9 rounded-lg bg-[#3DF5A6] flex items-center justify-center font-display font-bold text-[#0B1426] text-sm tracking-tight shadow-[0_0_20px_rgba(61,245,166,0.45)] group-hover:scale-105 transition-transform">
            DE
          </span>
          <div className="leading-tight">
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#EEF2F6] block">
              DIGITAL EYES<span className="text-[#3DF5A6]">.</span>
            </span>
            <span className="text-[10px] tracking-widest uppercase text-[#EEF2F6]/75 hidden sm:block">
              See Beyond. Grow Beyond.
            </span>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-[#EEF2F6]/85 hover:text-[#3DF5A6] transition-colors relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-[#3DF5A6] hover:after:w-full after:transition-all after:duration-300 focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-4 rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] text-sm font-semibold transition-all shadow-[0_0_20px_rgba(61,245,166,0.38)] hover:shadow-[0_0_28px_rgba(61,245,166,0.62)] focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
          >
            <MessageCircle className="w-4 h-4" />
            Let&apos;s Talk on WhatsApp
          </a>
        </div>

        <button
          ref={toggleBtnRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 text-[#EEF2F6]/85 hover:text-[#EEF2F6] focus-visible:outline-2 focus-visible:outline-[#3DF5A6] rounded-lg"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden bg-[#0B1426]/95 backdrop-blur-xl border-b border-[#EEF2F6]/15 px-5 sm:px-6 py-4 space-y-3"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-base text-[#EEF2F6]/85 hover:text-[#3DF5A6]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center w-full gap-1.5 px-4 py-2.5 rounded-full bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              Let&apos;s Talk on WhatsApp
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
