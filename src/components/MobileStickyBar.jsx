import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, ArrowUpRight } from 'lucide-react';
import { SERVICE_OPTIONS, buildWhatsAppUrl } from '../constants/services';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export default function MobileStickyBar({
  selectedService,
  onServiceChange,
  onGetQuote,
  isMobileMenuOpen = false,
}) {
  const [hiddenBySection, setHiddenBySection] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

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

  const isVisible = !hiddenBySection && !isMobileMenuOpen;
  const whatsappHref = buildWhatsAppUrl({ service: selectedService });

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          aria-label="Quick contact actions"
          initial={reducedMotion ? { opacity: 1 } : { y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { y: 24, opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.22, ease: 'easeOut' }}
          className="lg:hidden fixed bottom-3 inset-x-4 z-40 rounded-2xl bg-[#0B1426]/95 backdrop-blur-xl border border-[#3DF5A6]/40 shadow-[0_12px_36px_rgba(4,8,18,0.82)] p-2.5"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <label htmlFor="mobile-sticky-service" className="sr-only">
                Quick service selector
              </label>
              <select
                id="mobile-sticky-service"
                value={selectedService}
                onChange={(e) => onServiceChange(e.target.value)}
                className="w-full min-w-0 px-3 py-1.5 rounded-xl bg-[#EEF2F6]/[0.06] border border-[#EEF2F6]/20 text-xs font-medium text-[#EEF2F6] focus:outline-none focus:border-[#3DF5A6] truncate"
              >
                {SERVICE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#0B1426] text-[#EEF2F6]">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Chat on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => onGetQuote(selectedService)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#EEF2F6]/25 bg-[#EEF2F6]/[0.07] hover:border-[#3DF5A6] text-[#EEF2F6] text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
              >
                <span className="truncate">Get Quote</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#3DF5A6] shrink-0" />
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

