export const SERVICE_OPTIONS = [
  'Local SEO & GBP',
  'Search Engine Optimisation',
  'Meta Ads',
  'Google Ads',
  'Social Media Management',
  'Website Development',
  'E-commerce Development',
  'Lead Generation',
  'AI Video & Editing',
  'Personal Branding',
  'Graphic Design',
];

export const PUBLIC_CONTACT = {
  phoneDisplay: '+91 98400 00000',
  phoneHref: 'tel:+919840000000',
  email: 'hello@digitaleyes.in',
};

const ATTRIBUTION_STORAGE_KEY = 'de_lead_attribution_v1';

export function captureLeadAttribution() {
  if (typeof window === 'undefined') return null;
  try {
    const existing = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (existing) return JSON.parse(existing);

    const params = new URLSearchParams(window.location.search);
    const initial = {
      landingUrl: window.location.href.slice(0, 500),
      referrer: (document.referrer || '').slice(0, 500),
      utmSource: (params.get('utm_source') || '').slice(0, 120),
      utmMedium: (params.get('utm_medium') || '').slice(0, 120),
      utmCampaign: (params.get('utm_campaign') || '').slice(0, 120),
      utmTerm: (params.get('utm_term') || '').slice(0, 120),
      utmContent: (params.get('utm_content') || '').slice(0, 120),
    };
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(initial));
    return initial;
  } catch {
    return null;
  }
}

export function getLeadAttribution() {
  if (typeof window === 'undefined') return {};
  const base = captureLeadAttribution() || {};
  const payload = {
    currentUrl: window.location.href.slice(0, 500),
  };
  for (const key of [
    'landingUrl',
    'referrer',
    'utmSource',
    'utmMedium',
    'utmCampaign',
    'utmTerm',
    'utmContent',
  ]) {
    if (base[key]) payload[key] = base[key];
  }
  return payload;
}
