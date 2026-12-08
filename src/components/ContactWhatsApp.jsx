import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageCircle, Send, CheckCircle2, MapPin, Phone, Mail } from 'lucide-react';
import {
  GlitchText,
  NeonGlowText,
  SmoothSection,
  SplitTextReveal,
} from './MotionPrimitives';
import { SERVICE_OPTIONS, WHATSAPP_NUMBER, buildWhatsAppUrl } from '../constants/services';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

function formatPhoneDisplay(raw) {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export default function ContactWhatsApp({
  selectedService,
  onServiceChange,
  focusTrigger = 0,
}) {
  const [name, setName] = useState('');
  const [localService, setLocalService] = useState(SERVICE_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({ name: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [ringPulse, setRingPulse] = useState(false);

  const service = selectedService ?? localService;
  const setService = (val) => {
    if (onServiceChange) {
      onServiceChange(val);
    } else {
      setLocalService(val);
    }
  };

  const sectionRef = useRef(null);
  const cardGridRef = useRef(null);
  const nameInputRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (focusTrigger <= 0) return undefined;
    const focusTimer = window.setTimeout(() => {
      setRingPulse(true);
      nameInputRef.current?.focus({ preventScroll: true });
    }, 100);
    const pulseTimer = window.setTimeout(() => {
      setRingPulse(false);
    }, 1700);
    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(pulseTimer);
    };
  }, [focusTrigger]);

  useEffect(() => {
    if (!cardGridRef.current) return undefined;
    const panels = cardGridRef.current.querySelectorAll('.contact-panel');
    if (!panels.length) return undefined;

    if (reducedMotion) {
      gsap.set(panels, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.set(panels, { opacity: 0, y: 22 });
      ScrollTrigger.batch(panels, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    const nextErrors = {
      name: trimmedName ? '' : 'Please enter your name (cannot be blank).',
      message: trimmedMessage ? '' : 'Please describe your business requirements.',
    };

    if (nextErrors.name || nextErrors.message) {
      setErrors(nextErrors);
      return;
    }

    setErrors({ name: '', message: '' });

    const url = buildWhatsAppUrl({
      name: trimmedName,
      service,
      message: trimmedMessage,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <SmoothSection
      id="contact"
      className="py-16 sm:py-24 lg:py-32 bg-[#0B1426] border-t border-[#EEF2F6]/15 relative overflow-hidden"
    >
      <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-[#3DF5A6]/12 rounded-full blur-[140px] pointer-events-none" />

      <div ref={sectionRef} className="max-w-5xl mx-auto px-5 sm:px-6 relative z-10 space-y-12 sm:space-y-16">
        {/* Final Conversion Banner */}
        <div className="text-center space-y-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#3DF5A6]">
            <MessageCircle className="w-4 h-4" />
            <NeonGlowText text="Your Vision. Our Strategy. Real Growth." />
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#EEF2F6] tracking-tight leading-[1.12]">
            <SplitTextReveal text="Your Search for the Right Digital Marketing Team Ends Here." />
          </h2>
          <p className="text-[#EEF2F6]/80 text-base sm:text-lg max-w-2xl mx-auto">
            More Visibility. Better Connections. New Opportunities. Let&apos;s
            turn your business goals into a powerful digital strategy.
          </p>
        </div>

        <div ref={cardGridRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Info */}
          <div className="contact-panel lg:col-span-5 p-5 sm:p-7 rounded-3xl border border-[#EEF2F6]/15 bg-[#EEF2F6]/[0.05] space-y-6">
            <h3 className="font-display text-2xl font-bold text-[#EEF2F6]">
              <GlitchText text="Let's Build Something Bigger Together." />
            </h3>
            <p className="text-sm text-[#EEF2F6]/80 leading-relaxed">
              Have a project in mind? Looking for a reliable digital marketing
              team? Want to improve your online presence?
            </p>

            <div className="space-y-4 pt-2 text-sm text-[#EEF2F6]/90">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#3DF5A6] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#EEF2F6]">Service Locations</div>
                  <div className="text-[#EEF2F6]/75">Chennai, Coimbatore &amp; Across Tamil Nadu</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#3DF5A6] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#EEF2F6]">Phone / WhatsApp</div>
                  <a
                    href={`tel:+${String(WHATSAPP_NUMBER).replace(/\D/g, '')}`}
                    className="text-[#EEF2F6]/85 hover:text-[#3DF5A6] transition-colors inline-block"
                  >
                    {formatPhoneDisplay(WHATSAPP_NUMBER)}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#3DF5A6] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#EEF2F6]">Email</div>
                  <a
                    href="mailto:hello@digitaleyes.in"
                    className="text-[#EEF2F6]/85 hover:text-[#3DF5A6] transition-colors inline-block"
                  >
                    hello@digitaleyes.in
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp Form */}
          <form
            onSubmit={handleSubmit}
            className="contact-panel lg:col-span-7 p-5 sm:p-9 rounded-3xl border border-[#EEF2F6]/20 bg-[#EEF2F6]/[0.05] backdrop-blur-xl space-y-5 shadow-[0_0_50px_rgba(11,20,38,0.45)]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-[#EEF2F6]/90 mb-2">
                  Your Name
                </label>
                <input
                  ref={nameInputRef}
                  id="name"
                  type="text"
                  required
                  pattern=".*\S.*"
                  title="Please enter your name (cannot be blank)."
                  value={name}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                  onChange={(e) => {
                    const val = e.target.value;
                    setName(val);
                    if (errors.name && val.trim()) {
                      setErrors((prev) => ({ ...prev, name: '' }));
                    }
                  }}
                  placeholder="Your Name"
                  className={`w-full px-4 py-3 rounded-xl bg-[#0B1426]/85 border text-[#EEF2F6] placeholder-[#EEF2F6]/50 focus:outline-none focus:border-[#3DF5A6] focus:ring-1 focus:ring-[#3DF5A6] transition-colors ${ringPulse
                      ? reducedMotion
                        ? 'border-[#3DF5A6] ring-2 ring-[#3DF5A6]'
                        : 'border-[#3DF5A6] animate-ring-pulse'
                      : 'border-[#EEF2F6]/20'
                    }`}
                />
                {errors.name && (
                  <p id="name-error" role="alert" className="mt-1.5 text-xs text-[#FDA4AF]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="service" className="block text-sm font-medium text-[#EEF2F6]/90 mb-2">
                  Service Needed
                </label>
                <select
                  id="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#0B1426]/85 border border-[#EEF2F6]/20 text-[#EEF2F6] focus:outline-none focus:border-[#3DF5A6] focus:ring-1 focus:ring-[#3DF5A6] transition-colors"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0B1426] text-[#EEF2F6]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-[#EEF2F6]/90 mb-2">
                Business Requirements
              </label>
              <textarea
                id="message"
                rows={4}
                required
                value={message}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'message-error' : undefined}
                onChange={(e) => {
                  const val = e.target.value;
                  setMessage(val);
                  if (errors.message && val.trim()) {
                    setErrors((prev) => ({ ...prev, message: '' }));
                  }
                }}
                placeholder="Tell us about your business, goals, and what you'd like to achieve..."
                className="w-full px-4 py-3 rounded-xl bg-[#0B1426]/85 border border-[#EEF2F6]/20 text-[#EEF2F6] placeholder-[#EEF2F6]/50 focus:outline-none focus:border-[#3DF5A6] focus:ring-1 focus:ring-[#3DF5A6] transition-colors resize-none"
              />
              {errors.message && (
                <p id="message-error" role="alert" className="mt-1.5 text-xs text-[#FDA4AF]">
                  {errors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-4 px-6 rounded-xl bg-[#3DF5A6] hover:bg-[#5CF7B4] text-[#0B1426] font-semibold text-base flex items-center justify-center gap-2.5 transition-all shadow-[0_0_25px_rgba(61,245,166,0.38)] hover:shadow-[0_0_35px_rgba(61,245,166,0.62)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
            >
              {submitted ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Opening WhatsApp...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Get a Customised Quotation on WhatsApp
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </SmoothSection>
  );
}
