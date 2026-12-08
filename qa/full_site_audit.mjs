import { chromium } from 'playwright';
import * as XLSX from 'xlsx';
import path from 'path';

const URL = 'http://localhost:5173/';
const results = [];

function record(id, category, component, target, expected, actual, pass, viewport = 'Desktop (1440x900)') {
  results.push({
    'Test ID': id,
    Category: category,
    Component: component,
    'Element / Target': target,
    'Expected Result': expected,
    'Actual Result': actual,
    Status: pass ? 'PASS' : 'FAIL',
    Viewport: viewport,
  });
}

const browser = await chromium.launch({ headless: false });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => pageErrors.push(err.message));
page.on('response', (res) => {
  if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
});

// Intercept window.open to verify WhatsApp URL API call without leaving page
await page.addInitScript(() => {
  window.__openedUrls = [];
  window.open = (url) => {
    window.__openedUrls.push(String(url));
    return null;
  };
});

const response = await page.goto(URL, { waitUntil: 'networkidle' });

// 1. Smoke & SEO Tests
record(
  'TC-001',
  'Smoke',
  'App',
  'HTTP Response',
  'Status 200 OK',
  `Status ${response?.status()}`,
  response?.status() === 200
);

const title = await page.title();
record(
  'TC-002',
  'SEO',
  'index.html',
  '<title>',
  'Digital Marketing Agency in Tamil Nadu | Digital Eyes',
  title,
  title === 'Digital Marketing Agency in Tamil Nadu | Digital Eyes'
);

const metaDesc = await page.locator('meta[name="description"]').getAttribute('content');
record(
  'TC-003',
  'SEO',
  'index.html',
  'meta[name="description"]',
  'Non-empty SEO description mentioning Digital Eyes',
  metaDesc || 'Missing',
  Boolean(metaDesc && metaDesc.includes('Digital Eyes'))
);

// 2. Typography, Font Family, Font Size & Word Spacing Audit
const typoDesktop = await page.evaluate(() => {
  const body = getComputedStyle(document.body);
  const h1 = getComputedStyle(document.querySelector('h1'));
  const h2 = getComputedStyle(document.querySelector('h2'));
  const h2Texts = Array.from(document.querySelectorAll('h2')).map((el) => el.innerText.trim());
  return {
    bodyFont: body.fontFamily,
    bodySize: body.fontSize,
    h1Font: h1.fontFamily,
    h1Size: h1.fontSize,
    h2Font: h2.fontFamily,
    h2Size: h2.fontSize,
    h2LineHeight: h2.lineHeight,
    h2Texts,
  };
});

record(
  'TC-004',
  'Typography',
  'Global',
  'Body Font & Size',
  'Inter font family at 16px',
  `${typoDesktop.bodyFont} (${typoDesktop.bodySize})`,
  typoDesktop.bodyFont.includes('Inter') && typoDesktop.bodySize === '16px'
);

record(
  'TC-005',
  'Typography',
  'Global',
  'Heading Font (h1/h2)',
  'Space Grotesk font family',
  `h1: ${typoDesktop.h1Size}, h2: ${typoDesktop.h2Size}, line-height: ${typoDesktop.h2LineHeight}`,
  typoDesktop.h1Font.includes('Space Grotesk') && typoDesktop.h2Font.includes('Space Grotesk')
);

const hasSpaces = typoDesktop.h2Texts.every((t) => t.includes(' '));
record(
  'TC-006',
  'Typography',
  'MotionPrimitives',
  'SplitTextReveal Word Spacing',
  'All animated H2 headings preserve whitespace between words',
  typoDesktop.h2Texts.join(' | '),
  hasSpaces
);

// 3. Desktop 3D Canvas & Scroll Check
const desktopCanvasVisible = await page.locator('canvas').isVisible();
record(
  'TC-007',
  'Component / 3D',
  'HeroAgent3D',
  '<canvas> on Desktop',
  '3D canvas visible on desktop (>=1024px)',
  `visible=${desktopCanvasVisible}`,
  desktopCanvasVisible
);

// Scroll through the page to trigger all whileInView animations
const totalHeight = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y <= totalHeight; y += 600) {
  await page.evaluate((pos) => window.scrollTo(0, pos), y);
  await page.waitForTimeout(120);
}
await page.evaluate(() => window.scrollTo(0, 0));

// 4. Content & Text Checks across all sections
const serviceTitles = [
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

for (let i = 0; i < serviceTitles.length; i++) {
  const s = serviceTitles[i];
  const count = await page.getByRole('heading', { name: s }).count();
  record(
    `TC-SVC-${String(i + 1).padStart(2, '0')}`,
    'Content / Text',
    'Services',
    `Service Heading: ${s}`,
    'Heading rendered and visible',
    count > 0 ? 'Rendered' : 'Missing',
    count > 0
  );
}

const sectionChecks = [
  { id: 'TC-SEC-01', comp: 'Hero', text: 'You Run Your Business.' },
  { id: 'TC-SEC-02', comp: 'About', text: 'More Than an Agency.' },
  { id: 'TC-SEC-03', comp: 'About', text: 'Great Business. Struggling With Digital Marketing?' },
  { id: 'TC-SEC-04', comp: 'Process', text: 'One Team.' },
  { id: 'TC-SEC-05', comp: 'Process', text: 'From Vision to Results.' },
  { id: 'TC-SEC-06', comp: 'IndustriesAndPortfolio', text: 'Different Industries. One Growth Mindset.' },
  { id: 'TC-SEC-07', comp: 'IndustriesAndPortfolio', text: 'Ideas in Action. Strategies With Purpose.' },
  { id: 'TC-SEC-08', comp: 'FAQ', text: 'Frequently Asked Questions' },
  { id: 'TC-SEC-09', comp: 'ContactWhatsApp', text: 'Your Search for the Right Digital Marketing Team Ends Here.' },
  { id: 'TC-SEC-10', comp: 'Footer', text: '© 2026 Digital Eyes. All Rights Reserved.' },
];

for (const sc of sectionChecks) {
  const visible = await page.getByText(sc.text, { exact: false }).first().isVisible();
  record(
    sc.id,
    'Content / Text',
    sc.comp,
    sc.text,
    'Section text present and visible',
    visible ? 'Visible' : 'Not visible',
    visible
  );
}

// 5. Interactive Buttons & Accordions (Desktop)
const visibleButtons = page.locator('button:visible');
const btnTotal = await visibleButtons.count();
for (let i = 0; i < btnTotal; i++) {
  const btn = visibleButtons.nth(i);
  const label = (await btn.innerText()).trim() || (await btn.getAttribute('aria-label')) || `Button-${i}`;
  if ((await btn.getAttribute('type')) === 'submit') continue; // Tested separately in form test
  let ok = false;
  let actual = '';
  try {
    await btn.scrollIntoViewIfNeeded();
    await btn.click({ timeout: 3000 });
    ok = true;
    actual = 'Clicked successfully';
  } catch (err) {
    actual = err.message;
  }
  record(
    `TC-BTN-${String(i + 1).padStart(2, '0')}`,
    'Functional / Button',
    'Interactive UI',
    `Button: ${label}`,
    'Button clickable without errors',
    actual,
    ok
  );
}

// 6. Form Fields & WhatsApp API URL Integration Test
const nameField = page.locator('#name');
const serviceSelect = page.locator('#service');
const messageField = page.locator('#message');
const submitBtn = page.locator('button[type="submit"]');

const optionCount = await serviceSelect.locator('option').count();
record(
  'TC-FRM-01',
  'Form Field',
  'ContactWhatsApp',
  'Service <select> options',
  '13 service options available',
  `${optionCount} options found`,
  optionCount === 13
);

const isNameRequired = await nameField.getAttribute('required');
const isMsgRequired = await messageField.getAttribute('required');
record(
  'TC-FRM-02',
  'Form Validation',
  'ContactWhatsApp',
  'Required attributes (#name, #message)',
  'Both inputs enforce HTML5 required validation',
  `name=${isNameRequired !== null}, message=${isMsgRequired !== null}`,
  isNameRequired !== null && isMsgRequired !== null
);

await nameField.fill('Vignesh');
await serviceSelect.selectOption('Mobile App Development');
await messageField.fill('Need an iOS and Android app for my business.');
await submitBtn.click();

const btnFeedback = await submitBtn.innerText();
const openedUrls = await page.evaluate(() => window.__openedUrls);
const waUrl = openedUrls[0] || '';
const waValid =
  waUrl.startsWith('https://wa.me/919999999999?text=') &&
  waUrl.includes('Vignesh') &&
  waUrl.includes('Mobile%20App%20Development');

record(
  'TC-API-01',
  'API / Integration',
  'ContactWhatsApp',
  'WhatsApp Deep Link Payload',
  'Opens https://wa.me/919999999999?text=... with encoded Name, Service & Message',
  waUrl || 'No URL triggered',
  waValid
);

record(
  'TC-FRM-03',
  'Form Submission UI',
  'ContactWhatsApp',
  'Submit Button Feedback',
  'Displays "Opening WhatsApp..." after submit',
  btnFeedback.trim(),
  btnFeedback.includes('Opening WhatsApp...')
);

const desktopOverflow = await page.evaluate(
  () => document.documentElement.scrollWidth > window.innerWidth
);
record(
  'TC-LAY-01',
  'Layout / Responsive',
  'Global',
  'Desktop Horizontal Overflow',
  'scrollWidth <= innerWidth (0 overflow)',
  `overflow=${desktopOverflow}`,
  !desktopOverflow
);

// 7. Mobile Viewport (375x812) Tests
await page.setViewportSize({ width: 375, height: 812 });
await page.waitForTimeout(300);

const mobileCanvasVisible = await page.locator('canvas').isVisible().catch(() => false);
record(
  'TC-MOB-01',
  'Component / 3D',
  'HeroAgent3D',
  '<canvas> hidden on Mobile',
  '3D canvas hidden on mobile (<1024px)',
  `visible=${mobileCanvasVisible}`,
  !mobileCanvasVisible,
  'Mobile (375x812)'
);

const mobileOverflow = await page.evaluate(
  () => document.documentElement.scrollWidth > window.innerWidth
);
record(
  'TC-MOB-02',
  'Layout / Responsive',
  'Global',
  'Mobile Horizontal Overflow',
  'scrollWidth <= innerWidth (0 overflow)',
  `overflow=${mobileOverflow}`,
  !mobileOverflow,
  'Mobile (375x812)'
);

const toggleBtn = page.locator('button[aria-label="Toggle Menu"]');
await toggleBtn.click();
const mobileNavVisible = await page.locator('header a[href="#services"]').last().isVisible();
record(
  'TC-MOB-03',
  'Functional / Navigation',
  'Navbar',
  'Mobile Hamburger Menu',
  'Clicking toggle reveals mobile navigation links',
  `menuVisible=${mobileNavVisible}`,
  mobileNavVisible,
  'Mobile (375x812)'
);

// 8. Console, Page Errors & Network 404 Check
record(
  'TC-ERR-01',
  'Reliability / Network',
  'Global',
  'Console, Page & HTTP >=400 Errors',
  '0 console errors, 0 page errors, 0 failed network requests',
  `console=${consoleErrors.length}, page=${pageErrors.length}, http4xx=${failedRequests.length}`,
  consoleErrors.length === 0 && pageErrors.length === 0 && failedRequests.length === 0
);

await browser.close();

// Write Excel Workbook
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(results);
ws['!cols'] = [
  { wch: 12 },
  { wch: 22 },
  { wch: 24 },
  { wch: 38 },
  { wch: 46 },
  { wch: 46 },
  { wch: 10 },
  { wch: 18 },
];
XLSX.utils.book_append_sheet(wb, ws, 'Test Cases Report');

const outPath = path.resolve('test-cases-report.xlsx');
XLSX.writeFile(wb, outPath);

const passed = results.filter((r) => r.Status === 'PASS').length;
const failed = results.filter((r) => r.Status === 'FAIL').length;

console.log(
  JSON.stringify(
    {
      excelPath: outPath,
      totalTests: results.length,
      passed,
      failed,
      failedTests: results.filter((r) => r.Status === 'FAIL'),
      consoleErrors,
      failedRequests,
    },
    null,
    2
  )
);
