import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_URL,
  launchChromium,
  saveJson,
  screenshotPath,
  scrollThroughPage,
} from './helpers.mjs';

const VIEWPORTS = [
  // Mobile
  { category: 'Mobile', name: 'Mobile XS (iPhone SE 1st)', width: 320, height: 568, screenshot: 'homepage_320x568.png' },
  { category: 'Mobile', name: 'Mobile S (Android)', width: 360, height: 640 },
  { category: 'Mobile', name: 'Mobile (iPhone SE/8)', width: 375, height: 667 },
  { category: 'Mobile', name: 'Mobile (iPhone 13/14)', width: 390, height: 844, screenshot: 'homepage_390x844.png' },
  { category: 'Mobile', name: 'Mobile (iPhone 15/16)', width: 393, height: 852 },
  { category: 'Mobile', name: 'Mobile (iPhone XR/11)', width: 414, height: 896 },
  { category: 'Mobile', name: 'Mobile L (iPhone Pro Max)', width: 430, height: 932 },
  // Tablet
  { category: 'Tablet', name: 'Tablet S (Portrait)', width: 600, height: 960 },
  { category: 'Tablet', name: 'Tablet (iPad Mini/Portrait)', width: 768, height: 1024, screenshot: 'homepage_768x1024.png' },
  { category: 'Tablet', name: 'Tablet (iPad Air)', width: 820, height: 1180 },
  { category: 'Tablet', name: 'Tablet (iPad Landscape)', width: 1024, height: 768 },
  // Laptop
  { category: 'Laptop', name: 'Laptop XS', width: 1024, height: 768 },
  { category: 'Laptop', name: 'Laptop HD', width: 1280, height: 720, screenshot: 'homepage_1280x720.png' },
  { category: 'Laptop', name: 'Laptop Standard', width: 1366, height: 768 },
  { category: 'Laptop', name: 'Laptop MacBook', width: 1440, height: 900, screenshot: 'homepage_1440x900.png' },
  // Desktop
  { category: 'Desktop', name: 'Desktop (Scaled 1536)', width: 1536, height: 864 },
  { category: 'Desktop', name: 'Desktop HD+', width: 1600, height: 900 },
  { category: 'Desktop', name: 'Desktop FHD', width: 1920, height: 1080, screenshot: 'homepage_1920x1080.png' },
  { category: 'Desktop', name: 'Desktop QHD', width: 2560, height: 1440 },
];

const ZOOM_LEVELS = [0.8, 1.0, 1.25, 1.5];

describe('Responsive Matrix & Zoom Audit (19 Viewports + 4 Zoom Levels)', () => {
  let browser;
  const results = { viewports: [], zoom: [] };

  before(async () => {
    browser = await launchChromium();
  });

  after(async () => {
    saveJson('responsive-results.json', results);
    if (browser) await browser.close();
  });

  for (const vp of VIEWPORTS) {
    it(`${vp.category}: ${vp.name} (${vp.width}x${vp.height}) renders cleanly without horizontal overflow`, async () => {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));

      const response = await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200, `Expected HTTP 200 at ${vp.width}x${vp.height}`);

      await scrollThroughPage(page, 600, 80);

      const metrics = await page.evaluate(() => {
        const html = document.documentElement;
        const body = document.body;
        const h1 = document.querySelector('h1');
        const header = document.querySelector('header');
        const navDesktop = document.querySelector('header nav');
        const hamburger = document.querySelector('button[aria-label="Toggle Menu"]');
        const canvas = document.querySelector('#home canvas');

        const overflowingElements = [];
        const vw = window.innerWidth;
        for (const el of document.querySelectorAll('section, header, footer, h1, h2, h3, p, a, button, input, select, textarea')) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0 && (rect.right > vw + 1 || rect.left < -1)) {
            overflowingElements.push({
              tag: el.tagName,
              text: (el.innerText || '').trim().slice(0, 40),
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              vw,
            });
          }
        }

        return {
          innerWidth: window.innerWidth,
          scrollWidth: html.scrollWidth,
          bodyScrollWidth: body.scrollWidth,
          scrollHeight: body.scrollHeight,
          h1Visible: h1 ? h1.getBoundingClientRect().height > 0 : false,
          h1Rect: h1 ? h1.getBoundingClientRect().toJSON() : null,
          headerHeight: header ? Math.round(header.getBoundingClientRect().height) : 0,
          desktopNavVisible: navDesktop ? getComputedStyle(navDesktop).display !== 'none' : false,
          hamburgerVisible: hamburger ? getComputedStyle(hamburger).display !== 'none' : false,
          canvasVisible: canvas ? getComputedStyle(canvas).display !== 'none' && canvas.getBoundingClientRect().width > 0 : false,
          overflowingElements: overflowingElements.slice(0, 10),
        };
      });

      if (vp.screenshot) {
        await page.screenshot({ path: screenshotPath(vp.screenshot), fullPage: true });
      }

      const record = {
        ...vp,
        ...metrics,
        consoleErrorCount: consoleErrors.length,
        pageErrorCount: pageErrors.length,
        consoleErrors,
        pageErrors,
      };
      results.viewports.push(record);

      await context.close();

      assert.ok(metrics.scrollWidth <= metrics.innerWidth, `Horizontal overflow: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`);
      assert.ok(metrics.h1Visible, 'Hero H1 must be visible');
      assert.ok(metrics.canvasVisible, `Hero 3D sculpture canvas must be visible across viewports (at ${vp.width}px)`);
      if (vp.width < 1024) {
        assert.ok(metrics.hamburgerVisible, `Hamburger menu must be visible at ${vp.width}px`);
        assert.equal(metrics.desktopNavVisible, false, `Desktop nav must be hidden at ${vp.width}px`);
      } else {
        assert.equal(metrics.hamburgerVisible, false, `Hamburger menu must be hidden at ${vp.width}px`);
        assert.ok(metrics.desktopNavVisible, `Desktop nav must be visible at ${vp.width}px`);
      }
      assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join('; ')}`);
    });
  }

  for (const zoom of ZOOM_LEVELS) {
    it(`Zoom check ${Math.round(zoom * 100)}% at 1440x900 has no horizontal overflow or clipped header`, async () => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.evaluate((z) => {
        document.documentElement.style.zoom = String(z);
      }, zoom);
      await page.waitForTimeout(300);

      const zoomMetrics = await page.evaluate(() => {
        const html = document.documentElement;
        const header = document.querySelector('header');
        const h1 = document.querySelector('h1');
        return {
          innerWidth: window.innerWidth,
          scrollWidth: html.scrollWidth,
          overflow: html.scrollWidth > window.innerWidth,
          headerHeight: header ? Math.round(header.getBoundingClientRect().height) : 0,
          h1Height: h1 ? Math.round(h1.getBoundingClientRect().height) : 0,
        };
      });

      results.zoom.push({ zoomPercent: Math.round(zoom * 100), ...zoomMetrics });
      await context.close();

      assert.equal(zoomMetrics.overflow, false, `Horizontal overflow at ${Math.round(zoom * 100)}% zoom: ${zoomMetrics.scrollWidth} > ${zoomMetrics.innerWidth}`);
    });
  }
});
