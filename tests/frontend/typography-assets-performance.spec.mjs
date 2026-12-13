import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_URL,
  launchChromium,
  saveJson,
  scrollThroughPage,
} from './helpers.mjs';

describe('Typography, Color Contrast, Assets, Network & Performance Audit', () => {
  let browser;
  const auditData = {
    typography: {},
    contrastFailures: [],
    contrastSample: [],
    assets: {},
    network: { requests: [], errors400Plus: [], failedRequests: [], externalRequests: [] },
    consoleErrors: [],
    pageErrors: [],
    performance: {},
  };

  before(async () => {
    browser = await launchChromium();
  });

  after(async () => {
    saveJson('typography-assets-perf-results.json', auditData);
    if (browser) await browser.close();
  });

  it('Audits loaded fonts, computed typography scale, assets, external HDR/font requests, and console/network errors', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        auditData.consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      auditData.pageErrors.push(err.message);
    });
    page.on('requestfailed', (req) => {
      auditData.network.failedRequests.push({
        url: req.url(),
        resourceType: req.resourceType(),
        failure: req.failure()?.errorText || 'unknown',
      });
    });
    page.on('response', async (res) => {
      const url = res.url();
      const status = res.status();
      const req = res.request();
      const isExternal = !url.startsWith('http://localhost:5173');
      const entry = {
        url,
        status,
        resourceType: req.resourceType(),
        isExternal,
      };
      auditData.network.requests.push(entry);
      if (isExternal) {
        auditData.network.externalRequests.push(entry);
      }
      if (status >= 400) {
        auditData.network.errors400Plus.push(entry);
      }
    });

    // Inject CLS & LCP observers before navigation
    await page.addInitScript(() => {
      window.__qaPerf = { lcp: 0, cls: 0 };
      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          if (entries.length) {
            window.__qaPerf.lcp = Math.round(entries[entries.length - 1].startTime);
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              window.__qaPerf.cls += entry.value;
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {}
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await scrollThroughPage(page);
    await page.waitForTimeout(500);

    const typoAndAssets = await page.evaluate(async () => {
      await document.fonts.ready;
      const loadedFonts = [...document.fonts].map((f) => ({
        family: f.family,
        weight: f.weight,
        status: f.status,
      }));

      function sampleEl(selector) {
        const el = document.querySelector(selector);
        if (!el) return null;
        const cs = getComputedStyle(el);
        return {
          selector,
          fontFamily: cs.fontFamily,
          fontSize: cs.fontSize,
          lineHeight: cs.lineHeight,
          fontWeight: cs.fontWeight,
          color: cs.color,
        };
      }

      const imgs = [...document.querySelectorAll('img')].map((img) => ({
        src: img.src,
        alt: img.alt,
        complete: img.complete,
        naturalWidth: img.naturalWidth,
      }));

      const svgs = [...document.querySelectorAll('svg')];
      const canvas = document.querySelector('#home canvas');
      const webglAvailable = canvas
        ? Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
        : false;

      // Navigation Timing & Paint
      const nav = performance.getEntriesByType('navigation')[0];
      const paints = performance.getEntriesByType('paint');
      const fcp = paints.find((p) => p.name === 'first-contentful-paint');

      return {
        loadedFonts: loadedFonts.filter((f) => f.status === 'loaded'),
        allFontsCount: loadedFonts.length,
        samples: {
          body: sampleEl('body'),
          h1: sampleEl('h1'),
          h2: sampleEl('#about h2'),
          h3: sampleEl('#services h3'),
          tagline: sampleEl('header a span.uppercase'),
          footerCopyright: sampleEl('footer p.leading-relaxed, footer > div > div:last-child p'),
        },
        assets: {
          imgCount: imgs.length,
          brokenImgs: imgs.filter((i) => !i.complete || i.naturalWidth === 0),
          svgCount: svgs.length,
          canvasCount: document.querySelectorAll('canvas').length,
          canvasRect: canvas ? canvas.getBoundingClientRect().toJSON() : null,
          webglAvailable,
        },
        perf: {
          ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : null,
          domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
          loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
          fcpMs: fcp ? Math.round(fcp.startTime) : null,
          lcpMs: window.__qaPerf?.lcp ?? null,
          cls: Number((window.__qaPerf?.cls ?? 0).toFixed(4)),
        },
      };
    });

    auditData.typography = {
      loadedFonts: typoAndAssets.loadedFonts,
      samples: typoAndAssets.samples,
    };
    auditData.assets = typoAndAssets.assets;
    auditData.performance = typoAndAssets.perf;

    await context.close();

    const externalHdrRequests = auditData.network.externalRequests.filter(
      (r) => /githack|githubusercontent|\.hdr/i.test(r.url)
    );
    assert.equal(auditData.pageErrors.length, 0, `Uncaught page errors: ${auditData.pageErrors.join('; ')}`);
    assert.equal(auditData.network.errors400Plus.length, 0, `HTTP >=400 errors: ${JSON.stringify(auditData.network.errors400Plus)}`);
    assert.equal(auditData.assets.brokenImgs.length, 0, 'No broken <img> elements');
    assert.ok(auditData.typography.loadedFonts.length > 0, 'Google Fonts (Plus Jakarta Sans / Inter) should load');
    assert.ok(
      auditData.typography.loadedFonts.some((f) => f.family.includes('Plus Jakarta Sans')),
      'Plus Jakarta Sans display font must be loaded'
    );
    assert.ok(
      auditData.typography.loadedFonts.some((f) => f.family.includes('Inter')),
      'Inter body font must be loaded'
    );
    assert.equal(
      externalHdrRequests.length,
      0,
      `DEFECT: External HDR/CDN environment fetch detected: ${JSON.stringify(externalHdrRequests)}`
    );
  });

  it('Computes WCAG 2.1 AA contrast ratios across visible text elements', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(page);

    const contrastReport = await page.evaluate(() => {
      function parseRGBA(str) {
        const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!m) return null;
        return {
          r: parseInt(m[1], 10),
          g: parseInt(m[2], 10),
          b: parseInt(m[3], 10),
          a: m[4] !== undefined ? parseFloat(m[4]) : 1,
        };
      }

      function composite(fg, bg) {
        const a = fg.a;
        return {
          r: Math.round(fg.r * a + bg.r * (1 - a)),
          g: Math.round(fg.g * a + bg.g * (1 - a)),
          b: Math.round(fg.b * a + bg.b * (1 - a)),
          a: 1,
        };
      }

      function getEffectiveBg(el) {
        const layers = [];
        let curr = el;
        while (curr && curr.nodeType === 1) {
          const bg = parseRGBA(getComputedStyle(curr).backgroundColor);
          if (bg && bg.a > 0) layers.unshift(bg);
          curr = curr.parentElement;
        }
        let result = { r: 8, g: 7, b: 11, a: 1 }; // #08070B Obsidian base
        for (const layer of layers) {
          result = composite(layer, result);
        }
        return result;
      }

      function relLum({ r, g, b }) {
        const [rs, gs, bs] = [r, g, b].map((c) => {
          const s = c / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
      }

      function ratio(c1, c2) {
        const l1 = relLum(c1);
        const l2 = relLum(c2);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      }

      const failures = [];
      const checked = [];
      const seen = new Set();

      const els = [...document.querySelectorAll('h1,h2,h3,h4,p,a,button,span,label')];
      for (const el of els) {
        const text = [...el.childNodes]
          .filter((n) => n.nodeType === 3)
          .map((n) => n.textContent.trim())
          .join(' ')
          .trim();
        if (!text) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;

        const cs = getComputedStyle(el);
        // Skip transparent gradient clipped text
        if (cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)' || cs.color === 'rgba(0, 0, 0, 0)') continue;

        const fgRaw = parseRGBA(cs.color);
        if (!fgRaw) continue;
        const bg = getEffectiveBg(el);
        const fg = composite(fgRaw, bg);
        const cr = ratio(fg, bg);
        const fontSize = parseFloat(cs.fontSize);
        const fontWeight = parseInt(cs.fontWeight, 10) || 400;
        const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
        const threshold = isLarge ? 3.0 : 4.5;

        const key = `${cs.color}|${bg.r},${bg.g},${bg.b}|${fontSize}|${text.slice(0, 25)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const item = {
          text: text.slice(0, 50),
          tag: el.tagName.toLowerCase(),
          section: el.closest('section, header, footer')?.id || el.closest('section, header, footer')?.tagName.toLowerCase() || 'root',
          fontSize: `${fontSize}px`,
          fontWeight,
          fg: `rgb(${fg.r},${fg.g},${fg.b})`,
          bg: `rgb(${bg.r},${bg.g},${bg.b})`,
          contrastRatio: Number(cr.toFixed(2)),
          required: threshold,
          pass: cr >= threshold,
        };
        checked.push(item);
        if (!item.pass) failures.push(item);
      }

      return { totalChecked: checked.length, failures, sample: checked.slice(0, 20) };
    });

    auditData.contrastFailures = contrastReport.failures;
    auditData.contrastSample = contrastReport.sample;
    await context.close();

    assert.equal(
      contrastReport.failures.length,
      0,
      `DEFECT: ${contrastReport.failures.length} WCAG 2.1 AA contrast failures found (e.g. ${contrastReport.failures
        .slice(0, 5)
        .map((f) => `"${f.text}" ${f.contrastRatio}:1 < ${f.required}:1`)
        .join('; ')})`
    );
  });
});
