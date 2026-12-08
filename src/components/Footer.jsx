import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const socialLinks = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/digitaleyes.in/',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/digitaleyes.in/',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/digital-eyes-in/',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@digitaleyesin',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3v6Z" />
      </svg>
    ),
  },
];

const legalContent = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Digital Eyes respects your privacy. Information submitted through our WhatsApp enquiry form (your name, selected service, and project requirements) is composed directly into a WhatsApp message on your device and is never sold or shared with third-party data brokers.',
      'We use contact details solely to respond to your service enquiry, prepare tailored digital marketing proposals, and coordinate project delivery across Tamil Nadu.',
      'For privacy questions or data removal requests, email hello@digitaleyes.in.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All digital marketing, SEO, paid advertising, website development, and AI creative engagements with Digital Eyes are governed by mutually agreed project scopes and quotations.',
      'While we apply industry best practices and continuous optimisation, no agency can guarantee fixed search engine rankings, ad platform algorithms, or specific sales volume.',
      'Intellectual property created under a paid engagement transfers upon full settlement as specified in the project agreement.',
    ],
  },
};

export default function Footer() {
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => {
    if (!activeModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const modalData = activeModal ? legalContent[activeModal] : null;

  return (
    <footer className="bg-[#0B1426] border-t border-[#EEF2F6]/15 pt-12 sm:pt-16 pb-8 sm:pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 space-y-10 sm:space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#3DF5A6] flex items-center justify-center font-display font-bold text-[#0B1426] text-sm">
                DE
              </span>
              <div>
                <span className="font-display font-bold text-[#EEF2F6] block leading-none">
                  DIGITAL EYES
                </span>
                <span className="text-[11px] text-[#EEF2F6]/75">
                  See Beyond. Grow Beyond.
                </span>
              </div>
            </div>
            <p className="text-sm text-[#EEF2F6]/75 leading-relaxed">
              Your dedicated digital growth team, bringing strategy, creativity
              and technology together to help businesses build stronger brands,
              reach the right customers and grow online.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-[#EEF2F6] mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-[#EEF2F6]/75">
              <li><a href="#home" className="hover:text-[#3DF5A6] transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-[#3DF5A6] transition-colors">About Us</a></li>
              <li><a href="#services" className="hover:text-[#3DF5A6] transition-colors">Our Services</a></li>
              <li><a href="#portfolio" className="hover:text-[#3DF5A6] transition-colors">Portfolio</a></li>
              <li><a href="#faq" className="hover:text-[#3DF5A6] transition-colors">FAQ</a></li>
              <li><a href="#contact" className="hover:text-[#3DF5A6] transition-colors">Contact Us</a></li>
            </ul>
          </div>

          {/* Our Services */}
          <div>
            <h4 className="font-display font-semibold text-[#EEF2F6] mb-4">Our Services</h4>
            <ul className="space-y-1.5 text-sm text-[#EEF2F6]/75">
              <li>Local SEO &amp; Google Business Profile</li>
              <li>Search Engine Optimisation</li>
              <li>Meta Ads &amp; Google Ads</li>
              <li>Social Media Management</li>
              <li>Website &amp; E-commerce Development</li>
              <li>Lead Generation &amp; Personal Branding</li>
              <li>Video Editing, AI Video &amp; Graphic Design</li>
            </ul>
          </div>

          {/* Locations & Social */}
          <div className="space-y-6">
            <div>
              <h4 className="font-display font-semibold text-[#EEF2F6] mb-2">Service Locations</h4>
              <p className="text-sm text-[#EEF2F6]/75">Chennai | Coimbatore | Tamil Nadu</p>
            </div>
            <div>
              <h4 className="font-display font-semibold text-[#EEF2F6] mb-3">Follow Us</h4>
              <div className="flex flex-wrap items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow Digital Eyes on ${social.name}`}
                    className="w-10 h-10 rounded-xl border border-[#EEF2F6]/20 bg-[#EEF2F6]/[0.06] flex items-center justify-center text-[#EEF2F6]/85 hover:text-[#0B1426] hover:bg-[#3DF5A6] hover:border-[#3DF5A6] transition-colors focus-visible:outline-2 focus-visible:outline-[#3DF5A6] focus-visible:outline-offset-2"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#EEF2F6]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#EEF2F6]/70">
          <p>© 2026 Digital Eyes. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveModal('privacy')}
              className="hover:text-[#3DF5A6] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('terms')}
              className="hover:text-[#3DF5A6] transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {modalData && (
        <div
          className="fixed inset-0 z-[80] bg-[#0B1426]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#EEF2F6]/25 bg-[#0B1426] p-6 sm:p-8 space-y-4 shadow-[0_0_50px_rgba(61,245,166,0.16)]"
          >
            <div className="flex items-center justify-between gap-4">
              <h3 id="legal-modal-title" className="font-display text-xl font-bold text-[#EEF2F6]">
                {modalData.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-[#EEF2F6]/80 hover:text-[#EEF2F6] hover:bg-[#EEF2F6]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3DF5A6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-[#EEF2F6]/85 leading-relaxed">
              {modalData.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
