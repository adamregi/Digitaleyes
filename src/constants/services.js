export const SERVICE_OPTIONS = [
  'Local SEO & Google Business Profile',
  'Search Engine Optimisation (SEO)',
  'Meta Ads – Facebook & Instagram Advertising',
  'Google Ads',
  'Social Media Management',
  'Website Design & Development',
  'E-commerce Website Development',
  'Lead Generation',
  'Video Editing & AI Video Creation',
  'Personal Branding',
  'Graphic Design',
  'AI Chatbot and AI Agent for Business Support',
  'Mobile App Development',
];

export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919840000000';

export function buildWhatsAppUrl({
  name = '',
  service = SERVICE_OPTIONS[0],
  message = '',
} = {}) {
  const cleanNumber = String(WHATSAPP_NUMBER).replace(/\D/g, '');
  const baseIntro =
    "Hi Digital Eyes! I'm looking for digital marketing services for my business. I'd like to discuss my requirements and get a customised quotation.";

  if (!name && !message) {
    const quickText = `${encodeURIComponent(baseIntro)}%0A%0A*Service Interested In:* ${encodeURIComponent(
      service
    )}`;
    return `https://wa.me/${cleanNumber}?text=${quickText}`;
  }

  const text = `${encodeURIComponent(baseIntro)}%0A%0A*Name:* ${encodeURIComponent(
    name
  )}%0A*Service Interested In:* ${encodeURIComponent(
    service
  )}%0A*Requirements:* ${encodeURIComponent(message)}`;
  return `https://wa.me/${cleanNumber}?text=${text}`;
}

