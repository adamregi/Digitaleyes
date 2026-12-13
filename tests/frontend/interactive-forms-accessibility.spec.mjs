import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_URL,
  launchChromium,
  saveJson,
  screenshotPath,
  scrollThroughPage,
} from './helpers.mjs';

describe('Interactive Controls, FAQ, WhatsApp Form, Keyboard & Accessibility Audit', () => {
  let browser;
  const auditData = {
    visibleButtons: [],
    faq: {},
    form: {},
    accessibility: {},
    reducedMotion: {},
    newUxFeatures: {},
  };

  before(async () => {
    browser = await launchChromium();
  });

  after(async () => {
    saveJson('interactive-a11y-results.json', auditData);
    if (browser) await browser.close();
  });

  it('Audits all visible buttons and FAQ accordion open/close + ARIA attributes', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(page);

    const buttons = await page.evaluate(() => {
      return [...document.querySelectorAll('button')].map((b, i) => {
        const rect = b.getBoundingClientRect();
        return {
          index: i,
          text: (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(),
          type: b.getAttribute('type') || 'submit(default)',
          visible: rect.width > 0 && rect.height > 0,
          disabled: b.disabled,
          ariaExpanded: b.getAttribute('aria-expanded'),
          ariaControls: b.getAttribute('aria-controls'),
        };
      });
    });
    auditData.visibleButtons = buttons;

    // Test all 10 FAQ accordions
    const faqButtons = page.locator('#faq button');
    const faqCount = await faqButtons.count();
    const faqAriaResults = [];

    for (let i = 0; i < faqCount; i++) {
      const btn = faqButtons.nth(i);
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await page.waitForTimeout(300);
      const ariaExpanded = await btn.getAttribute('aria-expanded');
      const ariaControls = await btn.getAttribute('aria-controls');
      const answerEl = ariaControls ? page.locator(`#${ariaControls} p`) : page.locator('#faq .overflow-hidden p').first();
      const answerVisible = ariaExpanded === 'true' && (await answerEl.isVisible().catch(() => false));
      const answerText = answerVisible
        ? (await answerEl.innerText({ timeout: 2000 }).catch(() => '')).trim().slice(0, 60)
        : '';
      faqAriaResults.push({
        index: i,
        question: (await btn.innerText()).trim(),
        answerVisibleAfterClick: answerVisible,
        answerPreview: answerText,
        ariaExpanded,
        ariaControls,
      });
    }

    // Collapse last open item
    const lastFaqBtn = faqButtons.nth(faqCount - 1);
    await lastFaqBtn.click();
    await page.locator('#faq [role="region"]').first().waitFor({ state: 'detached', timeout: 2500 }).catch(() => {});
    const lastAriaAfterCollapse = await lastFaqBtn.getAttribute('aria-expanded');
    const allClosedCount = await page.locator('#faq [role="region"]').count();

    auditData.faq = {
      totalItems: faqCount,
      allClosedAfterToggleOff: allClosedCount === 0 && lastAriaAfterCollapse === 'false',
      lastAriaAfterCollapse,
      remainingOpenRegions: allClosedCount,
      ariaMissingCount: faqAriaResults.filter((r) => r.ariaExpanded === null).length,
      items: faqAriaResults,
    };

    await context.close();

    assert.equal(faqCount, 10, `Expected 10 FAQ items, got ${faqCount}`);
    assert.equal(lastAriaAfterCollapse, 'false', 'Collapsed FAQ trigger must update aria-expanded to "false"');
    assert.equal(allClosedCount, 0, 'Clicking open FAQ item should collapse and unmount its panel');
    assert.equal(
      auditData.faq.ariaMissingCount,
      0,
      `DEFECT: ${auditData.faq.ariaMissingCount}/${faqCount} FAQ accordion buttons are missing aria-expanded / aria-controls`
    );
  });

  it('Tests WhatsApp contact form empty validation, whitespace-only bypass, and valid submission payload', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    await page.addInitScript(() => {
      window.__openedUrls = [];
      window.open = (url, target, features) => {
        window.__openedUrls.push({ url, target, features });
        return null;
      };
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(page);

    const form = page.locator('#contact form');
    await form.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);

    const submitBtn = form.locator('button[type="submit"]');

    // 1. Empty submission
    await submitBtn.click();
    await page.waitForTimeout(200);
    const openedOnEmpty = await page.evaluate(() => window.__openedUrls.length);
    const nameValidityEmpty = await page.locator('#name').evaluate((el) => el.validity.valueMissing);

    // 2. Whitespace-only submission
    await page.locator('#name').fill('   ');
    await page.locator('#message').fill('   ');
    await submitBtn.click();
    await page.waitForTimeout(300);
    const openedOnWhitespace = await page.evaluate(() => [...window.__openedUrls]);

    if (openedOnWhitespace.length > 0) {
      await form.screenshot({ path: screenshotPath('defect_form_whitespace_bypass_1440x900.png') });
    }

    // 2b. Short message rejected cleanly by Express /api/contact backend validation (zero window.open)
    await page.waitForTimeout(1600);
    await page.locator('#name').fill('Arun Kumar');
    await page.locator('#service').selectOption('Meta Ads – Facebook & Instagram Advertising');
    await page.locator('#message').fill('Hi');
    await submitBtn.click();
    await page.locator('#message-error').waitFor({ state: 'visible', timeout: 4000 }).catch(() => {});
    const shortMsgErrorText = (await page.locator('#message-error').innerText().catch(() => '')).trim();
    const openedOnShortMsg = await page.evaluate(() => window.__openedUrls.length);

    // 3. Valid submission (with UTM attribution preserved)
    await page.evaluate(() => {
      window.__openedUrls = [];
    });
    await page.locator('#name').fill('Arun Kumar');
    await page.locator('#service').selectOption('Meta Ads – Facebook & Instagram Advertising');
    await page.locator('#message').fill('Looking for lead generation in Chennai.');
    await submitBtn.click();
    await page.waitForFunction(() => window.__openedUrls.length > 0, { timeout: 6000 }).catch(() => {});
    await page.waitForTimeout(200);

    const submittedText = await submitBtn.innerText();
    const openedOnValid = await page.evaluate(() => [...window.__openedUrls]);

    const contactLinks = await page.evaluate(() => {
      const contact = document.querySelector('#contact');
      const tel = contact?.querySelector('a[href^="tel:"]');
      const mailto = contact?.querySelector('a[href^="mailto:"]');
      return {
        telHref: tel?.getAttribute('href') || null,
        telText: tel?.innerText.trim() || null,
        mailtoHref: mailto?.getAttribute('href') || null,
        mailtoText: mailto?.innerText.trim() || null,
        hasPlaceholderNumber: /\+91\s*99999\s*99999|919999999999/.test(contact?.innerText || ''),
      };
    });

    auditData.form = {
      emptyBlockedByNativeRequired: openedOnEmpty === 0 && nameValidityEmpty === true,
      whitespaceBypassedValidation: openedOnWhitespace.length > 0,
      whitespacePayload: openedOnWhitespace[0] || null,
      validSubmissionOpenedCount: openedOnValid.length,
      validPayload: openedOnValid[0] || null,
      shortMsgErrorText,
      openedOnShortMsg,
      confirmationUiText: submittedText.trim(),
      contactLinks,
    };

    await context.close();

    assert.equal(auditData.form.emptyBlockedByNativeRequired, true, 'Empty form submit must be blocked');
    assert.equal(openedOnShortMsg, 0, 'Short (<10 chars) message rejected by backend must not open WhatsApp');
    assert.ok(shortMsgErrorText.length > 0, 'Backend validation error must be rendered beneath #message');
    assert.equal(auditData.form.validSubmissionOpenedCount, 1, 'Valid form submit must call window.open once');
    assert.ok(
      auditData.form.validPayload.url.startsWith('https://wa.me/919840000000?text='),
      `Valid payload must target backend-generated wa.me URL (919840000000), got: ${auditData.form.validPayload?.url}`
    );
    assert.equal(contactLinks.hasPlaceholderNumber, false, 'Contact section must not display placeholder +91 99999 99999');
    assert.equal(contactLinks.telHref, 'tel:+919840000000', 'Contact section must provide clickable tel: link');
    assert.equal(contactLinks.mailtoHref, 'mailto:hello@digitaleyes.in', 'Contact section must provide clickable mailto: link');
    assert.equal(
      auditData.form.whitespaceBypassedValidation,
      false,
      `DEFECT: Form allows whitespace-only ("   ") input to submit and opens WhatsApp with fallback text: ${auditData.form.whitespacePayload?.url}`
    );
  });

  it('Audits semantic landmarks, heading hierarchy, keyboard Tab focus visibility, and reduced-motion compliance', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(page);

    const a11y = await page.evaluate(() => {
      const lang = document.documentElement.getAttribute('lang');
      const mainCount = document.querySelectorAll('main').length;
      const headerCount = document.querySelectorAll('header').length;
      const footerCount = document.querySelectorAll('footer').length;
      const h1Count = document.querySelectorAll('h1').length;
      const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => ({
        level: parseInt(h.tagName[1], 10),
        text: h.innerText.replace(/\s+/g, ' ').trim().slice(0, 45),
      }));

      let headingSkip = false;
      for (let i = 1; i < headings.length; i++) {
        if (headings[i].level - headings[i - 1].level > 1) {
          headingSkip = { from: headings[i - 1], to: headings[i] };
          break;
        }
      }

      const inputsWithoutLabel = [...document.querySelectorAll('input, select, textarea')].filter((el) => {
        const id = el.id;
        return !id || !document.querySelector(`label[for="${id}"]`);
      }).length;

      const skipLink = document.querySelector('a[href="#main"], a.sr-only');

      return {
        lang,
        landmarks: { headerCount, mainCount, footerCount },
        h1Count,
        headingCount: headings.length,
        headingSkip,
        inputsWithoutLabel,
        hasSkipLink: Boolean(skipLink),
      };
    });

    // Keyboard tab test across first 12 focusable controls
    await page.evaluate(() => window.scrollTo(0, 0));
    const focusStates = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const active = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el) return null;
        const cs = getComputedStyle(el);
        return {
          tag: el.tagName.toLowerCase(),
          text: (el.innerText || el.getAttribute('aria-label') || el.id || '').replace(/\s+/g, ' ').trim().slice(0, 35),
          outlineStyle: cs.outlineStyle,
          outlineWidth: cs.outlineWidth,
          boxShadow: cs.boxShadow,
        };
      });
      focusStates.push(active);
    }

    auditData.accessibility = { ...a11y, focusStates };
    await context.close();

    // Reduced-motion test: ScrollLinkedRibbon must remain static at transform: none
    const rmContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmContext.newPage();
    await rmPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(rmPage);

    const ribbonTracks = rmPage.locator('#home .whitespace-nowrap.w-max, #portfolio .whitespace-nowrap.w-max');
    const ribbonCount = await ribbonTracks.count();
    const ribbonStates = [];
    for (let i = 0; i < ribbonCount; i++) {
      const track = ribbonTracks.nth(i);
      const visible = await track.isVisible();
      const t1 = await track.evaluate((el) => getComputedStyle(el).transform);
      await rmPage.evaluate((y) => window.scrollTo(0, y), 600);
      await rmPage.waitForTimeout(250);
      const t2 = await track.evaluate((el) => getComputedStyle(el).transform);
      ribbonStates.push({ index: i, visible, transformBefore: t1, transformAfter: t2 });
    }

    const scrubWordColor = await rmPage.locator('#services .scrub-word').first().evaluate((el) => getComputedStyle(el).color);

    auditData.reducedMotion = {
      ribbonCount,
      ribbonStates,
      allRibbonsStaticNone: ribbonStates.every((r) => r.visible && r.transformBefore === 'none' && r.transformAfter === 'none'),
      scrubWordColor,
    };

    await rmContext.close();

    assert.equal(a11y.h1Count, 1, 'Page must have exactly one H1');
    assert.equal(a11y.inputsWithoutLabel, 0, 'All form fields must have labels');
    assert.equal(a11y.hasSkipLink, true, 'Page must include a skip-to-content link');
    assert.ok(ribbonCount >= 2, `Expected >=2 ScrollLinkedRibbon tracks (#home & #portfolio), got ${ribbonCount}`);
    assert.equal(
      auditData.reducedMotion.allRibbonsStaticNone,
      true,
      `DEFECT: ScrollLinkedRibbon must remain visible at transform: none under prefers-reduced-motion: reduce, got: ${JSON.stringify(ribbonStates)}`
    );
  });

  it('Verifies Services category filter tabs, 1-tap service prefill, SpotlightTiltCard & ScrollScrubHighlight (Mobile 390x844 & Desktop 1440x900)', async () => {
    const expectedTabs = [
      { id: 'All', label: 'All (13)', count: 13 },
      { id: 'Growth & Ads', label: 'Growth & Ads', count: 5 },
      { id: 'Web & Mobile', label: 'Web & Mobile', count: 3 },
      { id: 'Branding & Video', label: 'Branding & Video', count: 4 },
      { id: 'AI & Automation', label: 'AI & Automation', count: 2 },
    ];

    // 1. Desktop 1440x900
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const deskPage = await deskCtx.newPage();
    const deskConsoleErrors = [];
    const deskPageErrors = [];
    deskPage.on('console', (m) => { if (m.type() === 'error') deskConsoleErrors.push(m.text()); });
    deskPage.on('pageerror', (e) => deskPageErrors.push(e.message));

    await deskPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await deskPage.locator('#services').scrollIntoViewIfNeeded();
    await deskPage.waitForTimeout(450);

    const desktopTabs = [];
    for (const tab of expectedTabs) {
      const btn = deskPage.getByRole('tab', { name: tab.label });
      await btn.click();
      await deskPage.waitForTimeout(220);

      const state = await deskPage.evaluate((label) => {
        const tabs = [...document.querySelectorAll('#services [role="tab"]')];
        const selectedTab = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
        const cards = [...document.querySelectorAll('#services .service-card')];
        const track = document.querySelector('#services .services-track');
        const trackWidth = track ? track.getBoundingClientRect().width : 0;

        // Group cards by row to check zero-orphan desktop grid
        const rows = new Map();
        for (const c of cards) {
          const r = c.getBoundingClientRect();
          const key = Math.round(r.top / 10) * 10;
          if (!rows.has(key)) rows.set(key, []);
          rows.get(key).push(Math.round(r.width));
        }
        const rowValues = [...rows.values()];
        const lastRowWidth = rowValues.length
          ? rowValues[rowValues.length - 1].reduce((a, b) => a + b, 0)
          : 0;
        const lastRowFillRatio = trackWidth ? Number((lastRowWidth / trackWidth).toFixed(2)) : 0;

        return {
          selectedLabel: selectedTab?.innerText.trim() || null,
          matchesExpectedTab: selectedTab?.innerText.trim() === label,
          selectedCount: tabs.filter((t) => t.getAttribute('aria-selected') === 'true').length,
          cardCount: cards.length,
          lastRowFillRatio,
          hasOrphan: rowValues.length > 1 && lastRowFillRatio < 0.85,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      }, tab.label);

      desktopTabs.push({ ...tab, ...state });
    }

    // Verify ScrollScrubHighlight illuminated words on #services
    const scrubColors = await deskPage.evaluate(() => {
      return [...document.querySelectorAll('#services .scrub-word')].map((w) => getComputedStyle(w).color);
    });

    // Verify SpotlightTiltCard radial pointer spotlight on desktop
    const firstCard = deskPage.locator('#services .service-card').first();
    const cardBox = await firstCard.boundingBox();
    await deskPage.mouse.move(cardBox.x + cardBox.width * 0.8, cardBox.y + cardBox.height * 0.25);
    await deskPage.waitForTimeout(150);
    const spotlightHover = await firstCard.evaluate((el) => ({
      spotOpacity: el.style.getPropertyValue('--spot-opacity'),
      mx: el.style.getPropertyValue('--mx'),
      my: el.style.getPropertyValue('--my'),
    }));
    await deskPage.mouse.move(10, 10);
    await deskPage.waitForTimeout(150);

    // Click "Find the Right Solution" on a filtered service card (e.g., AI Chatbot)
    const targetServiceTitle = 'AI Chatbot and AI Agent for Business Support';
    const targetCard = deskPage.locator('#services .service-card', { hasText: targetServiceTitle });
    await targetCard.locator('a', { hasText: 'Find the Right Solution' }).click();
    await deskPage.waitForTimeout(700);

    const desktopPrefill = await deskPage.evaluate(() => ({
      selectedService: document.querySelector('#service')?.value || null,
      activeElementId: document.activeElement?.id || null,
    }));

    await deskCtx.close();

    // 2. Mobile 390x844
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    const mobConsoleErrors = [];
    const mobPageErrors = [];
    mobPage.on('console', (m) => { if (m.type() === 'error') mobConsoleErrors.push(m.text()); });
    mobPage.on('pageerror', (e) => mobPageErrors.push(e.message));

    await mobPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await mobPage.locator('#services').scrollIntoViewIfNeeded();
    await mobPage.waitForTimeout(450);

    const mobileTabs = [];
    for (const tab of expectedTabs) {
      const btn = mobPage.getByRole('tab', { name: tab.label });
      await btn.click();
      await mobPage.waitForTimeout(220);

      const state = await mobPage.evaluate((label) => {
        const tabs = [...document.querySelectorAll('#services [role="tab"]')];
        const selectedTab = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
        const cards = [...document.querySelectorAll('#services .service-card')];
        const counterEl = document.querySelector('#services [role="tablist"] ~ div .tabular-nums');
        return {
          selectedLabel: selectedTab?.innerText.trim() || null,
          matchesExpectedTab: selectedTab?.innerText.trim() === label,
          cardCount: cards.length,
          counterText: counterEl?.innerText.trim() || null,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      }, tab.label);

      mobileTabs.push({ ...tab, ...state });
    }

    // Switch to Growth & Ads and click 1-tap prefill on first visible card (Local SEO)
    await mobPage.getByRole('tab', { name: 'Growth & Ads' }).click();
    await mobPage.waitForTimeout(250);
    const mobServiceTitle = 'Local SEO & Google Business Profile';
    const mobCard = mobPage.locator('#services .service-card', { hasText: mobServiceTitle });
    await mobCard.locator('a', { hasText: 'Find the Right Solution' }).click();
    await mobPage.waitForTimeout(700);

    const mobilePrefill = await mobPage.evaluate(() => ({
      selectedService: document.querySelector('#service')?.value || null,
      activeElementId: document.activeElement?.id || null,
    }));

    await mobCtx.close();

    auditData.newUxFeatures.services = {
      desktopTabs,
      mobileTabs,
      scrubWordCount: scrubColors.length,
      spotlightHover,
      desktopPrefill,
      mobilePrefill,
      deskErrors: [...deskConsoleErrors, ...deskPageErrors],
      mobErrors: [...mobConsoleErrors, ...mobPageErrors],
    };

    for (const t of desktopTabs) {
      assert.equal(t.cardCount, t.count, `Desktop tab "${t.label}" expected ${t.count} cards, got ${t.cardCount}`);
      assert.equal(t.matchesExpectedTab, true, `Desktop tab "${t.label}" aria-selected mismatch`);
      assert.equal(t.selectedCount, 1, 'Exactly 1 tab must have aria-selected="true"');
      assert.equal(t.hasOrphan, false, `Desktop tab "${t.label}" must not have an orphan card (fillRatio=${t.lastRowFillRatio})`);
      assert.equal(t.overflow, false, `Desktop tab "${t.label}" must not cause horizontal overflow`);
    }
    for (const t of mobileTabs) {
      const expectedCounter = `01 / ${String(t.count).padStart(2, '0')}`;
      assert.equal(t.cardCount, t.count, `Mobile tab "${t.label}" expected ${t.count} cards, got ${t.cardCount}`);
      assert.equal(t.matchesExpectedTab, true, `Mobile tab "${t.label}" aria-selected mismatch`);
      assert.equal(t.counterText, expectedCounter, `Mobile counter expected "${expectedCounter}", got "${t.counterText}"`);
      assert.equal(t.overflow, false, `Mobile tab "${t.label}" must not cause horizontal overflow`);
    }

    assert.ok(scrubColors.length > 0, 'ScrollScrubHighlight should render .scrub-word spans');
    assert.equal(spotlightHover.spotOpacity, '1', `SpotlightTiltCard should activate radial spotlight (--spot-opacity: 1) on desktop hover, got: ${JSON.stringify(spotlightHover)}`);
    assert.equal(desktopPrefill.selectedService, targetServiceTitle, 'Desktop 1-tap prefill must select clicked service in #service');
    assert.equal(desktopPrefill.activeElementId, 'name', 'Desktop 1-tap prefill must focus #name');
    assert.equal(mobilePrefill.selectedService, mobServiceTitle, 'Mobile 1-tap prefill must select clicked service in #service');
    assert.equal(mobilePrefill.activeElementId, 'name', 'Mobile 1-tap prefill must focus #name');
    assert.equal(auditData.newUxFeatures.services.deskErrors.length, 0, 'Zero desktop console/page errors during Services interactions');
    assert.equal(auditData.newUxFeatures.services.mobErrors.length, 0, 'Zero mobile console/page errors during Services interactions');
  });

  it('Verifies Hero 3D sculpture stage, WebGL fallback, and MobileStickyBar lifecycle & quote prefill (390x844 & 1440x900)', async () => {
    // 1. Desktop 1440x900: MobileStickyBar hidden, 3D sculpture canvas visible
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const deskPage = await deskCtx.newPage();
    await deskPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await deskPage.waitForSelector('#home canvas', { timeout: 10000 });
    await deskPage.evaluate(() => window.scrollTo(0, 1800));
    await deskPage.waitForTimeout(350);

    const desktopState = await deskPage.evaluate(() => {
      const stickyBar = document.querySelector('aside[aria-label="Quick contact actions"]');
      const stickyStyle = stickyBar ? getComputedStyle(stickyBar) : null;
      const canvas = document.querySelector('#home canvas');
      return {
        stickyBarHiddenOnDesktop: !stickyBar || stickyStyle.display === 'none' || stickyBar.getBoundingClientRect().height === 0,
        canvasWidth: canvas ? Math.round(canvas.getBoundingClientRect().width) : 0,
        canvasHeight: canvas ? Math.round(canvas.getBoundingClientRect().height) : 0,
      };
    });
    await deskCtx.close();

    // 1b. WebGL unavailable fallback check: static organic sculpture SVG renders cleanly
    const fbCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const fbPage = await fbCtx.newPage();
    await fbPage.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
        return origGetContext.call(this, type, ...args);
      };
    });
    await fbPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    const webglFallbackRendered = await fbPage.locator('#home [data-webgl-fallback="true"] svg').isVisible();
    await fbCtx.close();

    // 2. Mobile 390x844: 3D sculpture canvas + MobileStickyBar visibility lifecycle (hidden at scrollY=0, visible >220px) + Get Quote prefill
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await mobPage.waitForSelector('#home canvas', { timeout: 10000 });
    await mobPage.waitForTimeout(300);

    const stickyBar = mobPage.locator('aside[aria-label="Quick contact actions"]');
    const stickyAtHeroTop = await stickyBar.isVisible();
    const mobileHeroState = await mobPage.evaluate(() => {
      const canvas = document.querySelector('#home canvas');
      return {
        scrollY: window.scrollY,
        canvasWidth: canvas ? Math.round(canvas.getBoundingClientRect().width) : 0,
        canvasHeight: canvas ? Math.round(canvas.getBoundingClientRect().height) : 0,
        overflowAtHero: document.documentElement.scrollWidth > window.innerWidth,
        stickyAtHeroTop: Boolean(document.querySelector('aside[aria-label="Quick contact actions"]')),
      };
    });

    // Mid-scroll (#services, scrollY > 220): MobileStickyBar visible
    await mobPage.locator('#services').scrollIntoViewIfNeeded();
    await stickyBar.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
    const midScrollY = await mobPage.evaluate(() => Math.round(window.scrollY));
    const stickyAtMidScroll = await stickyBar.isVisible();
    const stickyBox = stickyAtMidScroll ? await stickyBar.boundingBox() : null;

    // Open mobile menu -> MobileStickyBar auto-hides
    await mobPage.locator('button[aria-label="Toggle Menu"]').click();
    await stickyBar.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    const stickyWithMenuOpen = await stickyBar.isVisible();

    // Close mobile menu -> MobileStickyBar reappears
    await mobPage.locator('button[aria-label="Toggle Menu"]').click();
    await stickyBar.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
    const stickyAfterMenuClose = await stickyBar.isVisible();

    // Scroll to #contact -> MobileStickyBar auto-hides
    await mobPage.locator('#contact').scrollIntoViewIfNeeded();
    await stickyBar.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    const stickyAtContact = await stickyBar.isVisible();

    // Scroll to footer -> MobileStickyBar auto-hides
    await mobPage.locator('footer').scrollIntoViewIfNeeded();
    await stickyBar.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    const stickyAtFooter = await stickyBar.isVisible();

    // Scroll back to #services, test minimize/expand dock, open service selector, select "Google Ads", & click Get Quote
    await mobPage.locator('#services').scrollIntoViewIfNeeded();
    await stickyBar.waitFor({ state: 'visible', timeout: 3000 });

    const minimizeBtn = stickyBar.locator('button[aria-label="Minimize quick contact dock"]');
    await minimizeBtn.click();
    const expandBtn = stickyBar.locator('button[aria-label="Expand quick contact dock"]');
    await expandBtn.waitFor({ state: 'visible', timeout: 2500 });
    const dockMinimizedOk = await expandBtn.isVisible();

    await expandBtn.click();
    const chooseServiceBtn = stickyBar.locator('button[aria-label="Choose service"]');
    await chooseServiceBtn.waitFor({ state: 'visible', timeout: 2500 });
    const dockExpandedOk = await chooseServiceBtn.isVisible();

    await chooseServiceBtn.click();
    const stickySelect = mobPage.locator('#mobile-sticky-service');
    await stickySelect.waitFor({ state: 'visible', timeout: 2500 });
    await stickySelect.selectOption('Google Ads');
    const stickyWaHref = await mobPage
      .locator('aside[aria-label="Quick contact actions"] a', { hasText: 'Chat on WhatsApp' })
      .getAttribute('href');
    await mobPage.locator('aside[aria-label="Quick contact actions"] button', { hasText: 'Get Quote' }).click();
    await mobPage.waitForFunction(() => document.activeElement?.id === 'name', { timeout: 3000 });

    const stickyQuoteResult = await mobPage.evaluate(() => ({
      selectedService: document.querySelector('#service')?.value || null,
      activeElementId: document.activeElement?.id || null,
    }));

    await mobCtx.close();

    // 2b. Verify MobileStickyBar at 320x568, 360x640, and 390x844 has 0 inner/page overflow and 0 clipping (DEF-014 regression)
    const dockBreakpointChecks = [];
    for (const dockVp of [
      { width: 320, height: 568 },
      { width: 360, height: 640 },
      { width: 390, height: 844 },
    ]) {
      const dCtx = await browser.newContext({ viewport: dockVp });
      const dPage = await dCtx.newPage();
      await dPage.goto(BASE_URL, { waitUntil: 'load' });
      await dPage.evaluate(() => document.fonts.ready);
      await dPage.evaluate(() => {
        const el = document.querySelector('#services');
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: 'instant' });
      });
      const dSticky = dPage.locator('aside[aria-label="Quick contact actions"]');
      await dSticky.waitFor({ state: 'visible', timeout: 3000 });
      await dPage.waitForTimeout(350);

      if (dockVp.width === 320) {
        await dPage.screenshot({ path: screenshotPath('final_mobile_dock_320x568.png') });
      }

      const state = await dPage.evaluate(() => {
        const dock = document.querySelector('aside[aria-label="Quick contact actions"]');
        const card = dock?.firstElementChild;
        const cardRect = card ? card.getBoundingClientRect() : null;
        const layoutWrap = card?.lastElementChild;
        const chooseBtn = dock?.querySelector('button[aria-label="Choose service"]');
        const minBtn = dock?.querySelector('button[aria-label="Minimize quick contact dock"]');
        const waLink = [...(dock?.querySelectorAll('a') || [])].find((a) => a.innerText.includes('Chat on WhatsApp'));
        const quoteBtn = [...(dock?.querySelectorAll('button') || [])].find((b) => b.innerText.includes('Get Quote'));

        const controls = [chooseBtn, minBtn, waLink, quoteBtn].map((el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            label: el.getAttribute('aria-label') || el.innerText.trim(),
            left: Math.round(r.left),
            right: Math.round(r.right),
            width: Math.round(r.width),
            height: Math.round(r.height),
            textTruncated: el.scrollWidth > el.clientWidth + 1,
            insideCard: cardRect ? r.left >= cardRect.left - 1 && r.right <= cardRect.right + 1 : false,
          };
        });

        return {
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
          dockVisible: Boolean(dock && cardRect && cardRect.height > 0),
          cardWidth: cardRect ? Math.round(cardRect.width) : 0,
          cardRight: cardRect ? Math.round(cardRect.right) : 0,
          layoutInnerOverflow: layoutWrap ? layoutWrap.scrollWidth > layoutWrap.clientWidth : true,
          controls,
        };
      });
      dockBreakpointChecks.push(state);
      await dCtx.close();
    }
    const xsDockState = dockBreakpointChecks[0];

    auditData.newUxFeatures.heroAndStickyBar = {
      desktopState,
      mobileHeroState,
      stickyLifecycle: {
        stickyAtHeroTop,
        midScrollY,
        stickyAtMidScroll,
        stickyBox,
        stickyWithMenuOpen,
        stickyAfterMenuClose,
        stickyAtContact,
        stickyAtFooter,
        dockMinimizedOk,
        dockExpandedOk,
      },
      xsDockState,
      dockBreakpointChecks,
      stickyWaHref,
      stickyQuoteResult,
    };

    assert.equal(desktopState.stickyBarHiddenOnDesktop, true, 'MobileStickyBar must be hidden on desktop (1440x900)');
    assert.ok(desktopState.canvasWidth > 0 && desktopState.canvasHeight > 0, 'Desktop Hero 3D canvas must render');
    assert.equal(webglFallbackRendered, true, 'Hero must render static sculptural SVG fallback when WebGL is unavailable');

    assert.ok(mobileHeroState.canvasWidth > 0 && mobileHeroState.canvasHeight > 0, 'Mobile Hero 3D canvas must render cleanly');
    assert.equal(mobileHeroState.overflowAtHero, false, 'Mobile Hero stage must not overflow horizontally');
    assert.equal(stickyAtHeroTop, false, 'MobileStickyBar must stay hidden at scrollY=0 (pastHero === false)');

    assert.ok(midScrollY > 220, `Expected mid-scroll Y > 220, got ${midScrollY}`);
    assert.equal(stickyAtMidScroll, true, 'MobileStickyBar must be visible at mid-scroll (#services, scrollY > 220) on 390x844');
    assert.ok(stickyBox && stickyBox.width <= 390, 'MobileStickyBar must fit inside 390px viewport');
    assert.equal(stickyWithMenuOpen, false, 'MobileStickyBar must hide when mobile menu is open');
    assert.equal(stickyAfterMenuClose, true, 'MobileStickyBar must reappear when mobile menu closes');
    assert.equal(stickyAtContact, false, 'MobileStickyBar must hide when #contact is in view');
    assert.equal(stickyAtFooter, false, 'MobileStickyBar must hide when footer is in view');
    assert.equal(dockMinimizedOk, true, 'MobileStickyBar minimize button must collapse dock to Expand button');
    assert.equal(dockExpandedOk, true, 'MobileStickyBar expand button must restore full dock');
    for (const d of dockBreakpointChecks) {
      assert.equal(d.dockVisible, true, `MobileStickyBar must be visible at ${d.innerWidth}px`);
      assert.equal(d.pageOverflow, false, `MobileStickyBar at ${d.innerWidth}px caused page overflow: scrollWidth=${d.scrollWidth}`);
      assert.equal(d.layoutInnerOverflow, false, `DEF-014: MobileStickyBar inner layout overflows card at ${d.innerWidth}px`);
      assert.ok(d.cardRight <= d.innerWidth, `MobileStickyBar card extends beyond ${d.innerWidth}px (right=${d.cardRight})`);
      for (const c of d.controls) {
        assert.ok(c && c.width > 0 && c.height > 0, `MobileStickyBar control missing/zero-sized at ${d.innerWidth}px: ${JSON.stringify(c)}`);
        assert.equal(c.insideCard, true, `DEF-014: Control "${c.label}" clips outside dock card at ${d.innerWidth}px: ${JSON.stringify(c)}`);
      }
      const chooseCtrl = d.controls[0];
      assert.ok(chooseCtrl.width >= 150, `Choose service button too narrow (${chooseCtrl.width}px) at ${d.innerWidth}px`);
    }
    assert.equal(stickyWaHref, '#contact', `MobileStickyBar WhatsApp button should route to #contact, got: ${stickyWaHref}`);
    assert.equal(stickyQuoteResult.selectedService, 'Google Ads', 'MobileStickyBar Get Quote must pre-select #service');
    assert.equal(stickyQuoteResult.activeElementId, 'name', 'MobileStickyBar Get Quote must focus #name');
  });

  it('Verifies GSAP ScrollTrigger pinned horizontal Services journey (Method A vertical scroll, Method B touch swipe, tab reset & card variation)', async () => {
    const viewports = [
      {
        label: 'desktop1440',
        width: 1440,
        height: 900,
        hasTouch: false,
        screenshotName: 'final_directive_services_pinned_1440x900.png',
      },
      {
        label: 'mobile390',
        width: 390,
        height: 844,
        hasTouch: true,
        screenshotName: 'final_directive_mobile_390x844.png',
      },
    ];

    const trackResults = {};

    for (const vp of viewports) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.hasTouch,
      });
      const page = await ctx.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      page.on('pageerror', (e) => pageErrors.push(e.message));

      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await scrollThroughPage(page);
      await page.waitForTimeout(350);

      const readTrackState = () =>
        page.evaluate(() => {
          const section = document.querySelector('#services');
          const spacer = section?.closest('.pin-spacer') || section;
          const wrap = document.querySelector('#services-panel');
          const track = document.querySelector('#services .services-track');
          const processSection = document.querySelector('#process');
          const cards = [...document.querySelectorAll('#services .service-card')];
          const counterEl = document.querySelector('#services [role="tablist"] ~ div .tabular-nums');
          const progressEl = document.querySelector('#services [role="tablist"] ~ div [aria-hidden="true"].rounded-full > div');
          const prevBtn = document.querySelector('#services button[aria-label="Previous service"]');
          const nextBtn = document.querySelector('#services button[aria-label="Next service"]');

          const cs = track ? getComputedStyle(track) : null;
          let tx = 0;
          if (cs && cs.transform && cs.transform !== 'none') {
            const m = new DOMMatrixReadOnly(cs.transform);
            tx = Math.round(m.m41);
          }

          const widths = cards.map((c) => Math.round(c.getBoundingClientRect().width));
          const heights = cards.map((c) => Math.round(c.getBoundingClientRect().height));
          const sectionRect = section ? section.getBoundingClientRect() : null;
          const spacerRect = spacer ? spacer.getBoundingClientRect() : null;
          const processRect = processSection ? processSection.getBoundingClientRect() : null;
          const maxScroll = track && wrap ? Math.max(0, track.scrollWidth - wrap.clientWidth) : 0;

          const cardSurfaces = cards.map((c) => ({
            num: c.querySelector('.tabular-nums')?.innerText.trim() || '',
            bg: getComputedStyle(c).backgroundColor,
            badgeBg: c.querySelector('.tabular-nums') ? getComputedStyle(c.querySelector('.tabular-nums')).backgroundColor : null,
          }));

          return {
            display: cs ? cs.display : null,
            scrollWidth: track ? Math.round(track.scrollWidth) : 0,
            wrapClientWidth: wrap ? Math.round(wrap.clientWidth) : 0,
            maxScroll: Math.round(maxScroll),
            tx,
            transformMatrix: cs ? cs.transform : 'none',
            pinStart: spacerRect ? Math.round(spacerRect.top + window.scrollY) : 0,
            sectionTop: sectionRect ? Math.round(sectionRect.top) : null,
            processTop: processRect ? Math.round(processRect.top) : null,
            scrollY: Math.round(window.scrollY),
            pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
            cardCount: cards.length,
            minWidth: widths.length ? Math.min(...widths) : 0,
            maxWidth: widths.length ? Math.max(...widths) : 0,
            widthDelta: widths.length ? Math.max(...widths) - Math.min(...widths) : 0,
            minHeight: heights.length ? Math.min(...heights) : 0,
            maxHeight: heights.length ? Math.max(...heights) : 0,
            heightDelta: heights.length ? Math.max(...heights) - Math.min(...heights) : 0,
            hasLegacyPrevBtn: Boolean(prevBtn),
            hasLegacyNextBtn: Boolean(nextBtn),
            counterText: counterEl ? counterEl.innerText.trim() : null,
            progressWidth: progressEl ? progressEl.style.width : null,
            cardSurfaces,
          };
        });

      // Position at top of #services pin-spacer (start: 'top top')
      const baseMetrics = await readTrackState();
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), baseMetrics.pinStart);
      await page.waitForTimeout(700);
      const initial = await readTrackState();

      // Method A: Vertical scroll inside pinned zone advances .services-track matrix tx < 0 + counter + progress bar
      const midTargetY = initial.pinStart + Math.round(initial.maxScroll * 0.5);
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), midTargetY);
      await page.waitForFunction(
        () => {
          const track = document.querySelector('#services .services-track');
          if (!track) return false;
          const t = getComputedStyle(track).transform;
          if (!t || t === 'none') return false;
          return new DOMMatrixReadOnly(t).m41 < -150;
        },
        null,
        { timeout: 5000 }
      );
      await page.waitForTimeout(700);
      const afterVerticalScroll = await readTrackState();
      await page.screenshot({ path: screenshotPath(vp.screenshotName) });

      // Method B (mobile): Direct horizontal touch swipe on #services-panel advances ScrollTrigger progress cleanly
      let afterTouchSwipe = null;
      if (vp.hasTouch) {
        const cdp = await ctx.newCDPSession(page);
        const panelBox = await page.locator('#services-panel').boundingBox();
        const stickyDockBox = await page.locator('aside[aria-label="Quick contact actions"]').boundingBox().catch(() => null);
        const maxSafeY = stickyDockBox ? Math.floor(stickyDockBox.y - 16) : Math.floor(vp.height - 20);
        const y = Math.min(Math.round(panelBox.y + 45), maxSafeY);
        const startX = Math.round(panelBox.x + panelBox.width * 0.85);
        const endX = Math.round(panelBox.x + panelBox.width * 0.15);

        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: startX, y, id: 1 }],
        });
        for (let step = 1; step <= 8; step++) {
          const curX = Math.round(startX + ((endX - startX) * step) / 8);
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x: curX, y, id: 1 }],
          });
          await page.waitForTimeout(25);
        }
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        });
        await page.waitForTimeout(800);
        afterTouchSwipe = await readTrackState();
      }

      // Verify ScrollTrigger unpins cleanly into #process without scroll trapping
      const pastEndY = initial.pinStart + initial.maxScroll + 350;
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), pastEndY);
      await page.waitForTimeout(750);
      const afterRelease = await readTrackState();

      // Switch Category Filter tab -> must reset progress to 01 / 05 and tx to ~0
      await page.getByRole('tab', { name: 'Growth & Ads' }).click();
      await page.waitForTimeout(700);
      const afterFilterTab = await readTrackState();

      // Switch back to All (13) -> must show 01 / 13 and tx ~0
      await page.getByRole('tab', { name: 'All (13)' }).click();
      await page.waitForTimeout(700);
      const afterAllTab = await readTrackState();

      await ctx.close();

      trackResults[vp.label] = {
        initial,
        afterVerticalScroll,
        afterTouchSwipe,
        afterRelease,
        afterFilterTab,
        afterAllTab,
        errors: [...consoleErrors, ...pageErrors],
      };

      assert.equal(initial.hasLegacyPrevBtn, false, `${vp.label}: Legacy Previous button must be removed`);
      assert.equal(initial.hasLegacyNextBtn, false, `${vp.label}: Legacy Next button must be removed`);
      assert.equal(initial.display, 'flex', `${vp.label}: #services .services-track must have display: flex`);
      assert.ok(initial.maxScroll > 0, `${vp.label}: .services-track must overflow wrap for horizontal journey (maxScroll=${initial.maxScroll})`);
      assert.equal(initial.pageOverflow, false, `${vp.label}: documentElement must have zero horizontal page overflow`);
      assert.equal(initial.widthDelta, 0, `${vp.label}: all service cards must have uniform width (delta=${initial.widthDelta})`);
      assert.equal(initial.heightDelta, 0, `${vp.label}: all service cards must have uniform height (delta=${initial.heightDelta})`);
      assert.ok(Math.abs(initial.tx) <= 5, `${vp.label}: initial track tx must be ~0, got ${initial.tx}`);
      assert.equal(initial.counterText, '01 / 13', `${vp.label}: initial counter expected "01 / 13", got "${initial.counterText}"`);

      // Flagship card visual variation (01, 06, 09, 12 crimson #F32E35 with #4E50DE badges; others #181622 obsidian)
      for (const card of initial.cardSurfaces) {
        if (['01', '06', '09', '12'].includes(card.num)) {
          assert.equal(card.bg, 'rgb(243, 46, 53)', `${vp.label}: flagship card ${card.num} must use #F32E35 crimson surface`);
          assert.equal(card.badgeBg, 'rgb(78, 80, 222)', `${vp.label}: flagship card ${card.num} badge must use #4E50DE indigo accent`);
        } else {
          assert.equal(card.bg, 'rgb(24, 22, 34)', `${vp.label}: complementary card ${card.num} must use #181622 obsidian surface`);
        }
      }

      // Method A assertions
      assert.ok(afterVerticalScroll.tx < -150, `${vp.label}: Method A vertical scroll must translate .services-track left (tx=${afterVerticalScroll.tx})`);
      assert.ok(Math.abs(afterVerticalScroll.sectionTop) <= 8, `${vp.label}: #services must remain pinned at top while scrolling horizontally (sectionTop=${afterVerticalScroll.sectionTop})`);
      assert.notEqual(afterVerticalScroll.counterText, '01 / 13', `${vp.label}: counter must advance from 01 / 13 during horizontal scroll`);
      assert.ok(
        parseInt(afterVerticalScroll.progressWidth, 10) > parseInt(initial.progressWidth, 10),
        `${vp.label}: progress bar width must increase (${initial.progressWidth} -> ${afterVerticalScroll.progressWidth})`
      );

      // Method B assertions (mobile touch swipe)
      if (vp.hasTouch) {
        assert.ok(afterTouchSwipe, 'Mobile touch swipe state must be captured');
        assert.ok(
          afterTouchSwipe.tx < afterVerticalScroll.tx - 40,
          `${vp.label}: Method B horizontal touch swipe must advance .services-track further left (${afterVerticalScroll.tx} -> ${afterTouchSwipe.tx})`
        );
        assert.ok(
          parseInt(afterTouchSwipe.progressWidth, 10) >= parseInt(afterVerticalScroll.progressWidth, 10),
          `${vp.label}: Method B touch swipe must advance progress bar (${afterVerticalScroll.progressWidth} -> ${afterTouchSwipe.progressWidth})`
        );
      }

      // Release to #process (zero scroll trapping)
      assert.ok(
        afterRelease.processTop < vp.height,
        `${vp.label}: ScrollTrigger must release cleanly into #process without scroll trapping (processTop=${afterRelease.processTop})`
      );

      // Category Filter tabs reset progress to 01 / N
      assert.equal(afterFilterTab.cardCount, 5, `${vp.label}: Growth & Ads tab must render 5 cards`);
      assert.equal(afterFilterTab.counterText, '01 / 05', `${vp.label}: Growth & Ads tab must reset counter to "01 / 05"`);
      assert.ok(Math.abs(afterFilterTab.tx) <= 10, `${vp.label}: Growth & Ads tab must reset track tx to ~0 (got ${afterFilterTab.tx})`);

      assert.equal(afterAllTab.cardCount, 13, `${vp.label}: All (13) tab must restore 13 cards`);
      assert.equal(afterAllTab.counterText, '01 / 13', `${vp.label}: All (13) tab must reset counter to "01 / 13"`);
      assert.ok(Math.abs(afterAllTab.tx) <= 10, `${vp.label}: All (13) tab must reset track tx to ~0 (got ${afterAllTab.tx})`);
      assert.equal(trackResults[vp.label].errors.length, 0, `${vp.label}: zero console/page errors allowed`);
    }

    auditData.newUxFeatures.servicesHorizontalTrack = trackResults;
  });

  it('Verifies Hero gradient typography, primary/secondary button gradient & magnetic system, and multi-layer Hero parallax', async () => {
    // 1. Desktop 1440x900: pointer magnetic buttons & multi-layer Hero parallax
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const deskPage = await deskCtx.newPage();
    await deskPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await deskPage.waitForTimeout(600);

    // Move mouse to right side of Hero to trigger parallax + magnetic hover on primary CTA
    await deskPage.mouse.move(1240, 260, { steps: 8 });
    await deskPage.waitForTimeout(350);

    const parallaxDesk = await deskPage.evaluate(() => {
      const bg = document.querySelector('#home [data-parallax-layer="background"]');
      const mid = document.querySelector('#home [data-parallax-layer="mid-backdrop"]');
      const copy = document.querySelector('#home [data-parallax-layer="foreground-copy"]');
      const stage = document.querySelector('#home [data-parallax-layer="stage-3d"]');
      return {
        bgTransform: bg?.style.transform || '',
        midTransform: mid?.style.transform || '',
        copyTransform: copy?.style.transform || '',
        stageTransform: stage?.style.transform || '',
        gradWordsCount: document.querySelectorAll('h1 .hero-gradient-text').length,
      };
    });

    const primaryCta = deskPage.locator('#home a.btn-primary-gradient');
    const secondaryCta = deskPage.locator('#home a.btn-secondary-gradient');
    const pBox = await primaryCta.boundingBox();
    const sBox = await secondaryCta.boundingBox();
    assert.ok(pBox && pBox.height > 36, 'Primary gradient CTA must be immediately sized & clickable');
    assert.ok(sBox && sBox.height > 36, 'Secondary gradient CTA must be immediately sized & clickable');

    await deskPage.mouse.move(pBox.x + pBox.width * 0.85, pBox.y + pBox.height * 0.25);
    await deskPage.waitForTimeout(180);
    const btnHoverState = await deskPage.evaluate(() => {
      const p = document.querySelector('#home a.btn-primary-gradient');
      const s = document.querySelector('#home a.btn-secondary-gradient');
      return {
        primaryBg: getComputedStyle(p).backgroundImage,
        secondaryBorderImage: getComputedStyle(s).backgroundImage,
        magX: p.style.getPropertyValue('--mag-x'),
        magY: p.style.getPropertyValue('--mag-y'),
        tiltX: p.style.getPropertyValue('--tilt-x'),
        tiltY: p.style.getPropertyValue('--tilt-y'),
      };
    });

    // Scroll Hero partway to confirm unified scroll interaction runs cleanly with zero errors
    await deskPage.evaluate(() => window.scrollTo(0, 320));
    await deskPage.waitForTimeout(250);
    const deskAfterScroll = await deskPage.evaluate(() => ({
      scrollY: window.scrollY,
      canvasHeight: document.querySelector('#home canvas')?.getBoundingClientRect().height || 0,
    }));

    await deskCtx.close();

    // 1b. Mobile touch parallax + scroll check (390x844, hasTouch: true)
    const touchCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const touchPage = await touchCtx.newPage();
    await touchPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await touchPage.waitForTimeout(450);
    await touchPage.evaluate(() => {
      const hero = document.querySelector('#home');
      if (!hero) return;
      hero.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [new Touch({ identifier: 1, target: hero, clientX: 120, clientY: 360 })] }));
      hero.dispatchEvent(new TouchEvent('touchmove', { bubbles: true, touches: [new Touch({ identifier: 1, target: hero, clientX: 230, clientY: 320 })] }));
    });
    await touchPage.waitForTimeout(280);
    const touchParallax = await touchPage.evaluate(() => ({
      stageTransform: document.querySelector('#home [data-parallax-layer="stage-3d"]')?.style.transform || '',
    }));
    await touchCtx.close();

    // 2. Reduced motion: parallax & magnetic vars remain static
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await rmPage.mouse.move(1200, 300, { steps: 5 });
    await rmPage.waitForTimeout(250);
    const rmParallax = await rmPage.evaluate(() => ({
      bgTransform: document.querySelector('#home [data-parallax-layer="background"]')?.style.transform || '',
      stageTransform: document.querySelector('#home [data-parallax-layer="stage-3d"]')?.style.transform || '',
    }));
    await rmCtx.close();

    assert.equal(parallaxDesk.gradWordsCount, 3, 'Hero gradient should apply cleanly to the 3 words "Grow It Digitally."');
    assert.ok(parallaxDesk.bgTransform.includes('translate3d('), 'Hero background layer must apply GPU translate3d parallax');
    assert.ok(parallaxDesk.stageTransform.includes('translate3d('), 'Hero 3D stage layer must apply GPU translate3d parallax');
    assert.notEqual(parallaxDesk.bgTransform, parallaxDesk.stageTransform, 'Hero parallax layers must move at distinct depths');
    assert.ok(
      btnHoverState.primaryBg.includes('rgb(243, 46, 53)') && btnHoverState.primaryBg.includes('rgb(78, 80, 222)'),
      `Primary CTA must use #F32E35 -> #4E50DE gradient (got: ${btnHoverState.primaryBg})`
    );
    assert.ok(
      btnHoverState.magX && btnHoverState.magX !== '0px',
      `Desktop primary CTA must respond magnetically to mouse movement (got magX=${btnHoverState.magX})`
    );
    assert.ok(deskAfterScroll.scrollY > 200 && deskAfterScroll.canvasHeight > 0, 'Hero 3D stage must remain intact on scroll interaction');
    assert.ok(touchParallax.stageTransform.includes('translate3d('), 'Mobile Hero 3D stage must respond smoothly to touch drag parallax');
    assert.equal(rmParallax.bgTransform, '', 'Reduced motion must disable Hero background parallax transforms');
    assert.equal(rmParallax.stageTransform, '', 'Reduced motion must disable Hero 3D stage parallax transforms');
  });
});
