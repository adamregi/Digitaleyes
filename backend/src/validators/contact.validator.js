import { z } from 'zod';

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

function stripControlChars(str, { allowNewlines = false } = {}) {
  let out = '';
  for (const ch of str) {
    const code = ch.charCodeAt(0);
    if ((code >= 32 && code !== 127) || (allowNewlines && (code === 10 || code === 13 || code === 9))) {
      out += ch;
    }
  }
  return out.trim();
}

const safeHttpUrlSchema = z
  .string()
  .max(500, 'URL metadata is too long.')
  .transform((val) => stripControlChars(val))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'http:' || u.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Tracking URL must be a valid http(s) URL.' }
  );

const utmFieldSchema = z
  .string()
  .max(120, 'UTM parameter exceeds maximum length.')
  .transform((val) => stripControlChars(val));

const trackingSchema = z
  .object({
    landingUrl: safeHttpUrlSchema.optional(),
    currentUrl: safeHttpUrlSchema.optional(),
    referrer: safeHttpUrlSchema.optional(),
    utmSource: utmFieldSchema.optional(),
    utmMedium: utmFieldSchema.optional(),
    utmCampaign: utmFieldSchema.optional(),
    utmTerm: utmFieldSchema.optional(),
    utmContent: utmFieldSchema.optional(),
  })
  .strict();

export const contactPayloadSchema = z
  .object({
    name: z
      .string({ required_error: 'Please enter your name (cannot be blank).' })
      .transform((val) => stripControlChars(val))
      .refine((val) => val.length >= 2, 'Please enter your name (at least 2 characters).')
      .refine((val) => val.length <= 100, 'Your name must be 100 characters or fewer.'),
    service: z
      .string({ required_error: 'Please select a service.' })
      .transform((val) => stripControlChars(val))
      .refine((val) => SERVICE_OPTIONS.includes(val), 'Please choose a valid service option.'),
    message: z
      .string({ required_error: 'Please describe your business requirements.' })
      .transform((val) => stripControlChars(val, { allowNewlines: true }))
      .refine(
        (val) => val.length >= 10,
        'Please share at least 10 characters about your requirements.'
      )
      .refine(
        (val) => val.length <= 2000,
        'Business requirements must be 2000 characters or fewer.'
      ),
    website: z.string().max(200).optional().default(''),
    formRenderedAt: z.number().finite().nonnegative().optional(),
    idempotencyKey: z
      .string()
      .transform((val) => stripControlChars(val))
      .refine((val) => !val || (val.length >= 8 && val.length <= 128), 'Invalid idempotency key.')
      .optional(),
    tracking: trackingSchema.optional(),
  })
  .strict();
