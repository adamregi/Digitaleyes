import { loadConfig } from '../backend/src/config/env.js';
import { createApp } from '../backend/src/app.js';

let cachedApp = null;
let cachedConfigError = null;

function buildVercelEnv(env) {
  if (env.ALLOWED_ORIGINS) return env;
  const fallbackOrigins = [
    env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '',
    env.VERCEL_URL ? `https://${env.VERCEL_URL}` : '',
  ].filter(Boolean);
  if (fallbackOrigins.length === 0) return env;
  return {
    ...env,
    ALLOWED_ORIGINS: fallbackOrigins.join(','),
  };
}

export function getApp() {
  if (cachedApp) return cachedApp;

  try {
    const config = loadConfig(buildVercelEnv(process.env));
    cachedApp = createApp(config);
    cachedConfigError = null;
    return cachedApp;
  } catch (err) {
    cachedConfigError = err;
    return (req, res) => {
      if (req.url?.startsWith('/api/health')) {
        return res.status(200).json({ ok: false, configured: false });
      }
      return res.status(503).json({
        success: false,
        code: 'SERVICE_NOT_CONFIGURED',
        message: 'WhatsApp enquiry service is not configured yet. Please set WHATSAPP_NUMBER in Vercel environment variables.',
      });
    };
  }
}

export function getConfigError() {
  return cachedConfigError;
}
