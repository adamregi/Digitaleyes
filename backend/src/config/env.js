function parsePositiveInt(raw, fallback, name) {
  if (raw === undefined || raw === '') return fallback;
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error(`Invalid integer configuration for ${name}.`);
  }
  return num;
}

function parseNonNegativeInt(raw, fallback, name) {
  if (raw === undefined || raw === '') return fallback;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 0) {
    throw new Error(`Invalid non-negative integer configuration for ${name}.`);
  }
  return num;
}

export function loadConfig(env = process.env) {
  const nodeEnv = String(env.NODE_ENV || 'development').trim();
  const port = parsePositiveInt(env.PORT, 5000, 'PORT');
  if (port > 65535) {
    throw new Error('Invalid PORT: must be <= 65535.');
  }

  const rawNumber = String(env.WHATSAPP_NUMBER || '').trim();
  if (!/^\+?\d{10,15}$/.test(rawNumber)) {
    throw new Error('Invalid or missing WHATSAPP_NUMBER: expected 10 to 15 numeric digits.');
  }
  const normalizedWhatsApp = rawNumber.replace(/^\+/, '');

  const defaultDevOrigins = 'http://localhost:5173,http://127.0.0.1:5173';
  const rawOrigins = String(
    env.ALLOWED_ORIGINS || (nodeEnv === 'production' ? '' : defaultDevOrigins)
  ).trim();

  const allowedOrigins = rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (allowedOrigins.includes('*')) {
    throw new Error('ALLOWED_ORIGINS cannot contain wildcard "*".');
  }
  if (nodeEnv === 'production' && allowedOrigins.length === 0) {
    throw new Error('ALLOWED_ORIGINS must be explicitly configured in production.');
  }

  for (const origin of allowedOrigins) {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`Invalid origin in ALLOWED_ORIGINS: ${origin}`);
    }
    if (nodeEnv === 'production' && parsed.protocol !== 'https:') {
      throw new Error(`Production ALLOWED_ORIGINS must use https:// (${origin}).`);
    }
  }

  const trustProxyRaw = String(env.TRUST_PROXY ?? (nodeEnv === 'production' ? '1' : '0')).trim();
  const trustProxy = trustProxyRaw === 'false' || trustProxyRaw === '0'
    ? false
    : /^\d+$/.test(trustProxyRaw)
      ? Number(trustProxyRaw)
      : trustProxyRaw;

  return {
    nodeEnv,
    port,
    whatsappNumber: normalizedWhatsApp,
    allowedOrigins,
    trustProxy,
    rateLimitWindowMs: parsePositiveInt(env.RATE_LIMIT_WINDOW_MS, 60_000, 'RATE_LIMIT_WINDOW_MS'),
    rateLimitMax: parsePositiveInt(env.RATE_LIMIT_MAX, 20, 'RATE_LIMIT_MAX'),
    minSubmitMs: parseNonNegativeInt(env.MIN_SUBMIT_MS, 1500, 'MIN_SUBMIT_MS'),
    idempotencyTtlMs: parsePositiveInt(env.IDEMPOTENCY_TTL_MS, 300_000, 'IDEMPOTENCY_TTL_MS'),
  };
}
