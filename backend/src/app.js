import crypto from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { contactPayloadSchema } from './validators/contact.validator.js';
import { buildWhatsAppRedirect } from './services/whatsapp.service.js';

export function createApp(config, options = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  // shortcut: in-memory TTL store for single-instance deployment; swap for Redis SET NX EX if horizontally scaled.
  const idempotencyStore = new Map();
  const MAX_IDEMPOTENCY_ENTRIES = 5000;

  const pruneIdempotency = (now) => {
    for (const [key, expiresAt] of idempotencyStore.entries()) {
      if (expiresAt <= now) {
        idempotencyStore.delete(key);
      }
    }
  };

  // Enforce HTTPS behind TLS-terminating proxy in production
  if (config.nodeEnv === 'production') {
    app.use((req, res, next) => {
      if (req.path === '/api/health') return next();
      const proto = req.get('x-forwarded-proto');
      if (req.secure || proto === 'https') return next();
      return res.status(403).json({
        success: false,
        code: 'HTTPS_REQUIRED',
        message: 'HTTPS is required for this endpoint.',
      });
    });
  }

  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (config.allowedOrigins.includes(origin)) return callback(null, true);
        const err = new Error('Origin not allowed by CORS.');
        err.status = 403;
        err.code = 'FORBIDDEN_ORIGIN';
        return callback(err);
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Idempotency-Key'],
    })
  );

  app.use(express.json({ limit: '24kb' }));

  const contactLimiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    limit: config.rateLimitMax,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler(_req, res) {
      res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        message: 'Too many enquiries from this connection. Please wait a minute before trying again.',
      });
    },
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/contact', contactLimiter, (req, res, next) => {
    try {
      if (!req.is('application/json')) {
        return res.status(415).json({
          success: false,
          code: 'UNSUPPORTED_MEDIA_TYPE',
          message: 'Content-Type must be application/json.',
        });
      }

      if (typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
        return res.status(400).json({
          success: false,
          code: 'INVALID_PAYLOAD',
          message: 'Request body must be a JSON object.',
        });
      }

      const parsed = contactPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        const fieldErrors = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0] ? String(issue.path[0]) : 'form';
          if (!fieldErrors[field]) fieldErrors[field] = issue.message;
        }
        return res.status(400).json({
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'Please review the highlighted fields and try again.',
          errors: fieldErrors,
        });
      }

      const data = parsed.data;
      const now = Date.now();

      if (data.website && data.website.length > 0) {
        return res.status(400).json({
          success: false,
          code: 'SPAM_DETECTED',
          message: 'Unable to process submission.',
        });
      }

      if (config.minSubmitMs > 0) {
        const elapsed = typeof data.formRenderedAt === 'number' ? now - data.formRenderedAt : -1;
        if (elapsed < config.minSubmitMs || data.formRenderedAt > now + 60_000) {
          return res.status(400).json({
            success: false,
            code: 'SUBMISSION_TOO_FAST',
            message: 'Please review your details briefly before submitting.',
          });
        }
      }

      const headerKey = req.get('Idempotency-Key')?.trim();
      const rawKey = headerKey || data.idempotencyKey;
      if (rawKey) {
        if (rawKey.length < 8 || rawKey.length > 128) {
          return res.status(400).json({
            success: false,
            code: 'INVALID_IDEMPOTENCY_KEY',
            message: 'Invalid idempotency key.',
          });
        }
        pruneIdempotency(now);
        const existingExpiry = idempotencyStore.get(rawKey);
        if (existingExpiry && existingExpiry > now) {
          return res.status(409).json({
            success: false,
            code: 'DUPLICATE_SUBMISSION',
            message: 'This enquiry was already submitted. Please edit your message to send a new enquiry.',
          });
        }
        if (idempotencyStore.size >= MAX_IDEMPOTENCY_ENTRIES) {
          const oldestKey = idempotencyStore.keys().next().value;
          idempotencyStore.delete(oldestKey);
        }
        idempotencyStore.set(rawKey, now + config.idempotencyTtlMs);
      }

      if (options.beforeResponse) {
        options.beforeResponse(data);
      }

      const submissionId = `DE-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const submittedAt = new Date(now).toISOString();

      const { redirectUrl } = buildWhatsAppRedirect({
        whatsappNumber: config.whatsappNumber,
        submissionId,
        submittedAt,
        name: data.name,
        service: data.service,
        message: data.message,
        tracking: data.tracking,
      });

      // Structured log strictly omits personal names, message copy, phone numbers, and client IP
      if (config.nodeEnv !== 'test') {
        console.info(
          JSON.stringify({
            event: 'contact_validated',
            submissionId,
            service: data.service,
            utmSource: data.tracking?.utmSource || null,
            timestamp: submittedAt,
          })
        );
      }

      return res.status(200).json({
        success: true,
        message: 'Form validated successfully',
        redirectUrl,
        submissionId,
      });
    } catch (err) {
      return next(err);
    }
  });

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      code: 'NOT_FOUND',
      message: 'Endpoint not found.',
    });
  });

  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({
        success: false,
        code: 'MALFORMED_JSON',
        message: 'Malformed JSON request body.',
      });
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({
        success: false,
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds size limit.',
      });
    }
    if (err.status === 403 && err.code === 'FORBIDDEN_ORIGIN') {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN_ORIGIN',
        message: 'Origin is not permitted.',
      });
    }

    if (config.nodeEnv !== 'test') {
      console.error(JSON.stringify({ event: 'server_error', code: err.code || 'INTERNAL_ERROR' }));
    }
    return res.status(500).json({
      success: false,
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong while preparing your WhatsApp enquiry. Please try again.',
    });
  });

  return app;
}
