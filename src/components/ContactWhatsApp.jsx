import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageCircle, Send, CheckCircle2, MapPin, Phone, Mail } from 'lucide-react';
import { BlurSharpReveal, MagneticButton, SmoothSection, SplitTextReveal } from './MotionPrimitives';
import { PUBLIC_CONTACT, SERVICE_OPTIONS, getLeadAttribution } from '../constants/services';
import { MOTION } from '../constants/motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

function makeIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `de-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function ContactWhatsApp({
  selectedService,
  onServiceChange,
  focusTrigger = 0,
}) {
  const [name, setName] = useState('');
  const [localService, setLocalService] = useState(SERVICE_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState({ name: '', message: '', form: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ringPulse, setRingPulse] = useState(false);

  const service = selectedService ?? localService;
  const formRenderedAtRef = useRef(0);
  const idempotencyKeyRef = useRef('');
  const rotateKey = () => {
    idempotencyKeyRef.current = makeIdempotencyKey();
  };

  useEffect(() => {
    formRenderedAtRef.current = Date.now();
    idempotencyKeyRef.current = makeIdempotencyKey();
  }, []);

  const setService = (val) => {
    rotateKey();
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
      gsap.set(panels, { opacity: 0, y: 18 });
      ScrollTrigger.batch(panels, {
        start: MOTION.viewportStart,
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: MOTION.durations.base,
            stagger: MOTION.stagger.wide,
            ease: MOTION.ease.gsap,
            clearProps: 'transform,opacity',
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    const nextErrors = {
      name: trimmedName ? '' : 'Please enter your name (cannot be blank).',
      message: trimmedMessage ? '' : 'Please describe your business requirements.',
      form: '',
    };

    if (nextErrors.name || nextErrors.message) {
      setErrors(nextErrors);
      return;
    }

    setErrors({ name: '', message: '', form: '' });
    setSubmitting(true);

    try {
      const activeKey = idempotencyKeyRef.current || makeIdempotencyKey();
      idempotencyKeyRef.current = activeKey;

      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': activeKey,
        },
        body: JSON.stringify({
          name: trimmedName,
          service,
          message: trimmedMessage,
          website,
          formRenderedAt: formRenderedAtRef.current,
          tracking: getLeadAttribution(),
        }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success || !payload?.redirectUrl) {
        const fieldErrs = payload?.errors || {};
        setErrors({
          name: fieldErrs.name || '',
          message: fieldErrs.message || '',
          form:
            fieldErrs.form ||
            (!fieldErrs.name && !fieldErrs.message
              ? payload?.message || 'Unable to prepare WhatsApp enquiry. Please check your details and try again.'
              : ''),
        });
        return;
      }

      window.open(payload.redirectUrl, '_blank', 'noopener,noreferrer');
      setSubmitted(true);
      rotateKey();
      setTimeout(() => setSubmitted(false), 4000);
    } catch {
      setErrors({
        name: '',
        message: '',
        form: 'Unable to reach our server right now. Please try again in a moment.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SmoothSection
      id="contact"
      className="fluid-section bg-[#08070B] text-[#FEFEFE] border-t border-[#2A2738] relative overflow-hidden"
    >
      <div ref={sectionRef} className="max-w-5xl mx-auto px-[var(--space-container-x)] relative z-10 space-y-10 sm:space-y-14">
        {/* Final Conversion Banner */}
        <div className="text-center space-y-3 sm:space-y-4">
          <p className="inline-flex items-center gap-2 fluid-label font-semibold uppercase text-[#F32E35]">
            <MessageCircle className="w-4 h-4" />
            <span>Your Vision. Our Strategy. Real Growth.</span>
          </p>
          <h2 className="font-display fluid-section-title font-bold text-[#FEFEFE]">
            <BlurSharpReveal>
              <SplitTextReveal text="Your Search for the Right Digital Marketing Team Ends Here." />
            </BlurSharpReveal>
          </h2>
          <p className="text-[#B4B2C2] fluid-body-lg max-w-2xl mx-auto">
            More Visibility. Better Connections. New Opportunities. Let&apos;s
            turn your business goals into a powerful digital strategy.
          </p>
        </div>

        <div ref={cardGridRef} className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Contact Info (Preserved 2-col on md+) */}
          <div className="contact-panel md:col-span-5 p-6 sm:p-7 rounded-2xl border border-[#2A2738] bg-[#111017] space-y-6">
            <h3 className="font-display fluid-subhead font-bold text-[#FEFEFE]">
              Let&apos;s Build Something Bigger Together.
            </h3>
            <p className="fluid-body-sm text-[#B4B2C2]">
              Have a project in mind? Looking for a reliable digital marketing
              team? Want to improve your online presence?
            </p>

            <div className="space-y-4 pt-2 fluid-body-sm text-[#FEFEFE]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#F32E35] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#FEFEFE]">Service Locations</div>
                  <div className="text-[#B4B2C2]">Chennai, Coimbatore &amp; Across Tamil Nadu</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#F32E35] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#FEFEFE]">Phone / WhatsApp</div>
                  <a
                    href={PUBLIC_CONTACT.phoneHref}
                    className="text-[#B4B2C2] hover:text-[#8B8DF2] transition-colors inline-block"
                  >
                    {PUBLIC_CONTACT.phoneDisplay}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#F32E35] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#FEFEFE]">Email</div>
                  <a
                    href={`mailto:${PUBLIC_CONTACT.email}`}
                    className="text-[#B4B2C2] hover:text-[#8B8DF2] transition-colors inline-block"
                  >
                    {PUBLIC_CONTACT.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp Form */}
          <form
            onSubmit={handleSubmit}
            className="contact-panel md:col-span-7 p-6 sm:p-8 rounded-2xl border border-[#2A2738] bg-[#111017] space-y-5"
          >
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label htmlFor="name" className="block fluid-body-sm font-medium text-[#FEFEFE] mb-2">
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
                    rotateKey();
                    if (errors.name && val.trim()) {
                      setErrors((prev) => ({ ...prev, name: '', form: '' }));
                    }
                  }}
                  placeholder="Your Name"
                  className={`w-full px-4 py-3 rounded-lg bg-[#08070B] border text-[#FEFEFE] placeholder-[#B4B2C2]/70 focus:outline-none focus:border-[#4E50DE] focus:ring-1 focus:ring-[#4E50DE] transition-colors ${
                    ringPulse
                      ? reducedMotion
                        ? 'border-[#4E50DE] ring-2 ring-[#4E50DE]'
                        : 'border-[#4E50DE] animate-ring-pulse'
                      : 'border-[#2A2738]'
                  }`}
                />
                {errors.name && (
                  <p id="name-error" role="alert" className="mt-1.5 text-xs font-medium text-[#FF6B70]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="service" className="block fluid-body-sm font-medium text-[#FEFEFE] mb-2">
                  Service Needed
                </label>
                <select
                  id="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-[#08070B] border border-[#2A2738] text-[#FEFEFE] focus:outline-none focus:border-[#4E50DE] focus:ring-1 focus:ring-[#4E50DE] transition-colors"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#111017] text-[#FEFEFE]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block fluid-body-sm font-medium text-[#FEFEFE] mb-2">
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
                  rotateKey();
                  if (errors.message && val.trim()) {
                    setErrors((prev) => ({ ...prev, message: '', form: '' }));
                  }
                }}
                placeholder="Tell us about your business, goals, and what you'd like to achieve..."
                className="w-full px-4 py-3 rounded-lg bg-[#08070B] border border-[#2A2738] text-[#FEFEFE] placeholder-[#B4B2C2]/70 focus:outline-none focus:border-[#4E50DE] focus:ring-1 focus:ring-[#4E50DE] transition-colors resize-none"
              />
              {errors.message && (
                <p id="message-error" role="alert" className="mt-1.5 text-xs font-medium text-[#FF6B70]">
                  {errors.message}
                </p>
              )}
            </div>

            {errors.form && (
              <p role="alert" className="text-xs sm:text-sm font-medium text-[#FF6B70] bg-[#08070B] border border-[#F32E35]/50 rounded-lg px-3.5 py-2.5">
                {errors.form}
              </p>
            )}

            <MagneticButton
              as="button"
              variant="primary"
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 rounded-lg disabled:opacity-75 font-semibold text-base flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FEFEFE] focus-visible:outline-offset-2"
            >
              {submitted ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Opening WhatsApp...
                </>
              ) : submitting ? (
                <>
                  <Send className="w-5 h-5 animate-pulse" />
                  Preparing WhatsApp Enquiry...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Get a Customised Quotation on WhatsApp
                </>
              )}
            </MagneticButton>
          </form>
        </div>
      </div>
    </SmoothSection>
  );
}
