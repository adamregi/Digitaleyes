import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config/env.js';
import { createApp } from '../src/app.js';

function makeTestConfig(overrides = {}) {
  return {
    nodeEnv: 'test',
    port: 0,
    whatsappNumber: '919840000000',
    allowedOrigins: ['http://localhost:5173'],
    trustProxy: false,
    rateLimitWindowMs: 60_000,
    rateLimitMax: 20,
    minSubmitMs: 1500,
    idempotencyTtlMs: 300_000,
    ...overrides,
  };
}

async function startServer(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
  });
}

describe('Digital Eyes Contact Backend API', () => {
  const servers = [];

  after(async () => {
    await Promise.all(
      servers.map((s) => new Promise((resolve) => s.close(resolve)))
    );
  });

  it('validates environment configuration & WHATSAPP_NUMBER strictly on startup', () => {
    assert.throws(() => loadConfig({ NODE_ENV: 'test' }), /WHATSAPP_NUMBER/);
    assert.throws(() => loadConfig({ NODE_ENV: 'test', WHATSAPP_NUMBER: '+91abc9840000000' }), /WHATSAPP_NUMBER/);
    assert.throws(() => loadConfig({ NODE_ENV: 'test', WHATSAPP_NUMBER: '12345' }), /WHATSAPP_NUMBER/);
    assert.throws(
      () =>
        loadConfig({
          NODE_ENV: 'production',
          WHATSAPP_NUMBER: '919840000000',
          ALLOWED_ORIGINS: '',
        }),
      /ALLOWED_ORIGINS/
    );
    assert.throws(
      () =>
        loadConfig({
          NODE_ENV: 'production',
          WHATSAPP_NUMBER: '919840000000',
          ALLOWED_ORIGINS: '*',
        }),
      /wildcard/
    );
    assert.throws(
      () =>
        loadConfig({
          NODE_ENV: 'production',
          WHATSAPP_NUMBER: '919840000000',
          ALLOWED_ORIGINS: 'http://digitaleyes.in',
        }),
      /https:\/\//
    );

    const validCfg = loadConfig({
      NODE_ENV: 'production',
      PORT: '5001',
      WHATSAPP_NUMBER: '+919840000000',
      ALLOWED_ORIGINS: 'https://digitaleyes.in,https://www.digitaleyes.in',
    });
    assert.equal(validCfg.whatsappNumber, '919840000000');
    assert.deepEqual(validCfg.allowedOrigins, ['https://digitaleyes.in', 'https://www.digitaleyes.in']);
  });

  it('handles valid submission, encodes WhatsApp message with labels & lead attribution, and omits IP', async () => {
    const app = createApp(makeTestConfig());
    const { server, baseUrl } = await startServer(app);
    servers.push(server);

    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:5173',
        'Idempotency-Key': 'key-valid-submission-001',
      },
      body: JSON.stringify({
        name: 'Arun Kumar',
        service: 'Meta Ads – Facebook & Instagram Advertising',
        message: 'Looking for high-intent lead generation across Chennai & Coimbatore.',
        formRenderedAt: Date.now() - 5000,
        tracking: {
          landingUrl: 'https://digitaleyes.in/?utm_source=google&utm_medium=cpc',
          currentUrl: 'https://digitaleyes.in/#contact',
          referrer: 'https://www.google.com/',
          utmSource: 'google',
          utmMedium: 'cpc',
          utmCampaign: 'tn_growth_q4',
          utmTerm: 'digital marketing chennai',
          utmContent: 'hero_cta',
        },
      }),
    });

    assert.equal(res.status, 200);
    assert.ok(res.headers.get('x-content-type-options'), 'Helmet security headers must be present');

    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.message, 'Form validated successfully');
    assert.match(body.submissionId, /^DE-[A-Z0-9]{8}$/);
    assert.ok(body.redirectUrl.startsWith('https://wa.me/919840000000?text='));

    const decoded = decodeURIComponent(body.redirectUrl.split('?text=')[1]);
    assert.ok(decoded.includes('*Your Name:* Arun Kumar'));
    assert.ok(decoded.includes('*Service Needed:* Meta Ads – Facebook & Instagram Advertising'));
    assert.ok(decoded.includes('*Business Requirements:* Looking for high-intent lead generation across Chennai & Coimbatore.'));
    assert.ok(decoded.includes(`- Submission ID: ${body.submissionId}`));
    assert.ok(decoded.includes('- UTM Source: google'));
    assert.ok(decoded.includes('- Referrer: https://www.google.com/'));
    assert.equal(decoded.includes('127.0.0.1'), false, 'Client IP must never appear in WhatsApp output');
  });

  it('rejects missing required fields, whitespace bypass, invalid types, invalid service, unknown keys, and bad tracking URLs', async () => {
    const app = createApp(makeTestConfig());
    const { server, baseUrl } = await startServer(app);
    servers.push(server);

    const baseValid = () => ({
      name: 'Priya Menon',
      service: 'Google Ads',
      message: 'Need Google Ads campaign setup for our dental clinics.',
      formRenderedAt: Date.now() - 4000,
    });

    const cases = [
      {},
      { service: 'Google Ads', message: 'Valid long enough message here' },
      { ...baseValid(), name: '   ' },
      { ...baseValid(), name: 'A'.repeat(101) },
      { ...baseValid(), message: '   ' },
      { ...baseValid(), message: 'Too short' },
      { ...baseValid(), service: 'Unlisted Service' },
      { ...baseValid(), name: 12345 },
      { ...baseValid(), extraUnexpectedField: 'injected' },
      {
        ...baseValid(),
        tracking: { landingUrl: 'javascript:alert(1)' },
      },
      {
        ...baseValid(),
        tracking: { utmSource: 'x'.repeat(121) },
      },
    ];

    for (const payload of cases) {
      const res = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.redirectUrl, undefined);
    }

    const wrongTypeRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: 'hello',
    });
    assert.equal(wrongTypeRes.status, 415);
  });

  it('rejects malformed JSON and oversized payloads without exposing stack traces', async () => {
    const app = createApp(makeTestConfig());
    const { server, baseUrl } = await startServer(app);
    servers.push(server);

    const badJsonRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name": "broken',
    });
    assert.equal(badJsonRes.status, 400);
    const badJson = await badJsonRes.json();
    assert.equal(badJson.code, 'MALFORMED_JSON');
    assert.equal(badJson.stack, undefined);

    const largeRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Oversize Test',
        service: 'Google Ads',
        message: 'A'.repeat(26_000),
        formRenderedAt: Date.now() - 4000,
      }),
    });
    assert.equal(largeRes.status, 413);
    const largeJson = await largeRes.json();
    assert.equal(largeJson.code, 'PAYLOAD_TOO_LARGE');
  });

  it('blocks honeypot spam, instant bot submissions, duplicate idempotency keys, and rate-limit bursts', async () => {
    const app = createApp(makeTestConfig({ rateLimitMax: 5, minSubmitMs: 1500 }));
    const { server, baseUrl } = await startServer(app);
    servers.push(server);

    const postContact = (payload, extraHeaders = {}) =>
      fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...extraHeaders },
        body: JSON.stringify(payload),
      });

    // 1. Honeypot triggered
    const hpRes = await postContact({
      name: 'Bot Lead',
      service: 'Google Ads',
      message: 'Automated message trying to bypass form spam protection.',
      website: 'https://bot-promo.invalid',
      formRenderedAt: Date.now() - 4000,
    });
    assert.equal(hpRes.status, 400);
    assert.equal((await hpRes.json()).code, 'SPAM_DETECTED');

    // 2. Submission too fast (< 1500ms)
    const fastRes = await postContact({
      name: 'Fast Bot',
      service: 'Google Ads',
      message: 'Automated message submitted within milliseconds of page load.',
      formRenderedAt: Date.now() - 100,
    });
    assert.equal(fastRes.status, 400);
    assert.equal((await fastRes.json()).code, 'SUBMISSION_TOO_FAST');

    // 3. Valid request + duplicate with same Idempotency-Key -> 409
    const payload = {
      name: 'Karthik Raj',
      service: 'Search Engine Optimisation (SEO)',
      message: 'Want to scale organic search visibility for our Coimbatore firm.',
      formRenderedAt: Date.now() - 5000,
    };
    const first = await postContact(payload, { 'Idempotency-Key': 'dup-check-0001' });
    assert.equal(first.status, 200);

    const dup = await postContact(payload, { 'Idempotency-Key': 'dup-check-0001' });
    assert.equal(dup.status, 409);
    assert.equal((await dup.json()).code, 'DUPLICATE_SUBMISSION');

    // 4. Exhaust remaining rate limit (request #5 allowed, #6 -> 429)
    const fifth = await postContact(payload, { 'Idempotency-Key': 'dup-check-0002' });
    assert.equal(fifth.status, 200);
    const sixth = await postContact(payload, { 'Idempotency-Key': 'dup-check-0003' });
    assert.equal(sixth.status, 429);
    assert.equal((await sixth.json()).code, 'RATE_LIMITED');
  });

  it('rejects unauthorized CORS origins and HTTP in production, and sanitizes internal 500 errors', async () => {
    const app = createApp(
      makeTestConfig({
        nodeEnv: 'production',
        trustProxy: 1,
        allowedOrigins: ['https://digitaleyes.in'],
      }),
      {
        beforeResponse() {
          throw new Error('Sensitive internal failure /var/secret');
        },
      }
    );
    const { server, baseUrl } = await startServer(app);
    servers.push(server);

    // Non-HTTPS in production -> 403
    const httpRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://digitaleyes.in',
      },
      body: JSON.stringify({}),
    });
    assert.equal(httpRes.status, 403);
    assert.equal((await httpRes.json()).code, 'HTTPS_REQUIRED');

    // Unauthorized CORS origin -> 403
    const badOriginRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-proto': 'https',
        Origin: 'https://evil-client.example',
      },
      body: JSON.stringify({}),
    });
    assert.equal(badOriginRes.status, 403);
    assert.equal((await badOriginRes.json()).code, 'FORBIDDEN_ORIGIN');

    // Unexpected server error -> safe 500 without stack/secret leakage
    const errRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-proto': 'https',
        Origin: 'https://digitaleyes.in',
      },
      body: JSON.stringify({
        name: 'Deepa S',
        service: 'Local SEO & Google Business Profile',
        message: 'Testing safe internal server error response.',
        formRenderedAt: Date.now() - 4000,
      }),
    });
    assert.equal(errRes.status, 500);
    const errBody = await errRes.json();
    assert.equal(errBody.code, 'INTERNAL_ERROR');
    assert.equal(JSON.stringify(errBody).includes('/var/secret'), false);
    assert.equal(errBody.stack, undefined);
  });
});
