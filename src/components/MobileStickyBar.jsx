import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, ArrowUpRight, ChevronUp, X } from 'lucide-react';
import { SERVICE_OPTIONS } from '../constants/services';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export default function MobileStickyBar({
  selectedService,
  onServiceChange,
  onGetQuote,
  isMobileMenuOpen = false,
}) {
  const [hiddenBySection, setHiddenBySection] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > 220);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onFocusIn = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || (tag === 'select' && e.target.id === 'service')) {
        setKeyboardOpen(true);
        setPickerOpen(false);
      }
    };
    const onFocusOut = () => {
      setKeyboardOpen(false);
    };

    const vv = window.visualViewport;
    const baseHeight = window.innerHeight;
    const onViewportResize = () => {
      if (vv && baseHeight - vv.height > 150) {
        setKeyboardOpen(true);
      } else {
        setKeyboardOpen(false);
      }
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    vv?.addEventListener('resize', onViewportResize);

    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      vv?.removeEventListener('resize', onViewportResize);
    };
  }, []);

  useEffect(() => {
    const contactEl = document.getElementById('contact');
    const footerEl = document.querySelector('footer');
    const targets = [contactEl, footerEl].filter(Boolean);
    if (!targets.length || typeof IntersectionObserver === 'undefined') return undefined;

    const visibleSet = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleSet.add(entry.target);
          } else {
            visibleSet.delete(entry.target);
          }
        }
        setHiddenBySection(visibleSet.size > 0);
      },
      { threshold: 0.05 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const isVisible = pastHero && !hiddenBySection && !isMobileMenuOpen && !keyboardOpen;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          aria-label="Quick contact actions"
          initial={reducedMotion ? { opacity: 1 } : { y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { y: 20, opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
          style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-3 pt-2 pointer-events-none"
        >
          {minimized ? (
            <div className="flex justify-end pointer-events-auto">
              <button
                type="button"
                onClick={() => setMinimized(false)}
                aria-label="Expand quick contact dock"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#101010] border border-[#D71920] text-[#F5F5F0] text-xs font-semibold shadow-lg cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#B8B8B8]" />
                <span>Quick Connect</span>
              </button>
            </div>
          ) : (
            <div className="pointer-events-auto rounded-xl bg-[#101010]/96 backdrop-blur-md border border-[#333333] shadow-[0_8px_28px_rgba(16, 16, 16,0.65)] p-2 space-y-1.5 overflow-hidden">
              {/* Expandable Service Selector Drawer */}
              <AnimatePresence>
                {pickerOpen && (
                  <motion.div
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.2 }}
                    className="overflow-hidden border-b border-[#333333] pb-2"
                  >
                    <div className="flex items-center justify-between px-1 pb-1.5">
                      <label
                        htmlFor="mobile-sticky-service"
                        className="text-[11px] font-semibold uppercase tracking-wider text-[#D71920]"
                      >
                        Select Service
                      </label>
                      <button
                        type="button"
                        onClick={() => setPickerOpen(false)}
                        aria-label="Close service selector"
                        className="p-1 text-[#B8B8B8] hover:text-[#F5F5F0] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <select
                      id="mobile-sticky-service"
                      value={selectedService}
                      onChange={(e) => {
                        onServiceChange(e.target.value);
                        setPickerOpen(false);
                      }}
                      className="w-full min-w-0 px-3 py-2 rounded-lg bg-[#101010] border border-[#333333] text-xs font-medium text-[#F5F5F0] focus:outline-none focus:border-[#D71920]"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#101010] text-[#F5F5F0]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Compact Responsive Action Dock */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
                <div className="flex items-center gap-1.5 w-full sm:w-auto sm:flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => setPickerOpen((prev) => !prev)}
                    aria-expanded={pickerOpen}
                    aria-label="Choose service"
                    className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg bg-[#101010] border border-[#333333] text-[#F5F5F0] text-[11px] font-medium min-w-0 flex-1 cursor-pointer truncate"
                  >
                    <span className="truncate">{selectedService}</span>
                    <ChevronUp
                      className={`w-3.5 h-3.5 text-[#D71920] shrink-0 transition-transform ${
                        pickerOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setMinimized(true)}
                    aria-label="Minimize quick contact dock"
                    className="sm:order-last p-2 rounded-lg text-[#B8B8B8] hover:text-[#F5F5F0] shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:flex items-center gap-1.5 w-full sm:w-auto shrink-0">
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onGetQuote(selectedService);
                    }}
                    className="btn-primary-gradient inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-[11px] sm:text-xs font-semibold focus-visible:outline-2 focus-visible:outline-[#F5F5F0] min-w-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Chat on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onGetQuote(selectedService)}
                    className="btn-secondary-gradient inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D71920] min-w-0"
                  >
                    <span className="truncate">Get Quote</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#D71920] shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
