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

    // 3. Valid submission
    await page.evaluate(() => {
      window.__openedUrls = [];
    });
    await page.waitForTimeout(4200); // wait for submitted state reset if triggered
    await page.locator('#name').fill('Arun Kumar');
    await page.locator('#service').selectOption('Meta Ads – Facebook & Instagram Advertising');
    await page.locator('#message').fill('Looking for lead generation in Chennai.');
    await submitBtn.click();
    await page.waitForTimeout(250);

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
      confirmationUiText: submittedText.trim(),
      contactLinks,
    };

    await context.close();

    assert.equal(auditData.form.emptyBlockedByNativeRequired, true, 'Empty form submit must be blocked');
    assert.equal(auditData.form.validSubmissionOpenedCount, 1, 'Valid form submit must call window.open once');
    assert.ok(
      auditData.form.validPayload.url.startsWith('https://wa.me/919840000000?text='),
      `Valid payload must target updated wa.me URL (919840000000), got: ${auditData.form.validPayload?.url}`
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

    // Reduced-motion test
    const rmContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmContext.newPage();
    await rmPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(rmPage);

    const marqueeEl = rmPage.locator('#portfolio .whitespace-nowrap.w-max').first();
    const transform1 = await marqueeEl.evaluate((el) => getComputedStyle(el).transform);
    await rmPage.waitForTimeout(700);
    const transform2 = await marqueeEl.evaluate((el) => getComputedStyle(el).transform);

    const typewriterEl = rmPage.locator('#home').locator('span.text-\\[\\#3DF5A6\\].font-semibold').first();
    const tw1 = await typewriterEl.innerText();
    await rmPage.waitForTimeout(500);
    const tw2 = await typewriterEl.innerText();

    auditData.reducedMotion = {
      marqueeMovedUnderReducedMotion: transform1 !== transform2,
      transform1,
      transform2,
      typewriterChangedUnderReducedMotion: tw1 !== tw2,
      tw1,
      tw2,
    };

    await rmContext.close();

    assert.equal(a11y.h1Count, 1, 'Page must have exactly one H1');
    assert.equal(a11y.inputsWithoutLabel, 0, 'All form fields must have labels');
    assert.equal(a11y.hasSkipLink, true, 'Page must include a skip-to-content link');
    assert.equal(
      auditData.reducedMotion.marqueeMovedUnderReducedMotion,
      false,
      'DEFECT: Infinite MarqueeStrip animation continues moving when prefers-reduced-motion: reduce is active'
    );
    assert.equal(
      auditData.reducedMotion.typewriterChangedUnderReducedMotion,
      false,
      'TypewriterText must remain static when prefers-reduced-motion: reduce is active'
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

    // Verify SpotlightTiltCard pointer tilt on desktop
    const firstCard = deskPage.locator('#services .service-card').first();
    const cardBox = await firstCard.boundingBox();
    await deskPage.mouse.move(cardBox.x + cardBox.width * 0.8, cardBox.y + cardBox.height * 0.25);
    await deskPage.waitForTimeout(150);
    const tiltTransform = await firstCard.evaluate((el) => el.style.transform);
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
        const counterEl = document.querySelector('#services .lg\\:hidden .font-display');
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

    // Switch to Growth & Ads and click 1-tap prefill on Meta Ads
    await mobPage.getByRole('tab', { name: 'Growth & Ads' }).click();
    await mobPage.waitForTimeout(200);
    const mobServiceTitle = 'Meta Ads – Facebook & Instagram Advertising';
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
      spotlightTiltTransform: tiltTransform,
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
      assert.equal(t.cardCount, t.count, `Mobile tab "${t.label}" expected ${t.count} cards, got ${t.cardCount}`);
      assert.equal(t.matchesExpectedTab, true, `Mobile tab "${t.label}" aria-selected mismatch`);
      assert.equal(t.counterText, `1 / ${t.count}`, `Mobile swipe counter expected "1 / ${t.count}", got "${t.counterText}"`);
      assert.equal(t.overflow, false, `Mobile tab "${t.label}" must not cause horizontal overflow`);
    }

    assert.ok(scrubColors.length > 0, 'ScrollScrubHighlight should render .scrub-word spans');
    assert.ok(tiltTransform.includes('perspective(900px)'), `SpotlightTiltCard should apply 3D tilt on desktop hover, got: ${tiltTransform}`);
    assert.equal(desktopPrefill.selectedService, targetServiceTitle, 'Desktop 1-tap prefill must select clicked service in #service');
    assert.equal(desktopPrefill.activeElementId, 'name', 'Desktop 1-tap prefill must focus #name');
    assert.equal(mobilePrefill.selectedService, mobServiceTitle, 'Mobile 1-tap prefill must select clicked service in #service');
    assert.equal(mobilePrefill.activeElementId, 'name', 'Mobile 1-tap prefill must focus #name');
    assert.equal(auditData.newUxFeatures.services.deskErrors.length, 0, 'Zero desktop console/page errors during Services interactions');
    assert.equal(auditData.newUxFeatures.services.mobErrors.length, 0, 'Zero mobile console/page errors during Services interactions');
  });

  it('Verifies Hero 3D Stage / MobileEyeVisual fallback and MobileStickyBar lifecycle & quote prefill (390x844 & 1440x900)', async () => {
    // 1. Desktop 1440x900: MobileStickyBar hidden, Hero 3D Stage visible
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
      const heroText = document.querySelector('#home')?.innerText || '';
      return {
        stickyBarHiddenOnDesktop: !stickyBar || stickyStyle.display === 'none' || stickyBar.getBoundingClientRect().height === 0,
        canvasWidth: canvas ? Math.round(canvas.getBoundingClientRect().width) : 0,
        canvasHeight: canvas ? Math.round(canvas.getBoundingClientRect().height) : 0,
        hasMoveAndClickCue: heroText.includes('Move & Click'),
      };
    });
    await deskCtx.close();

    // 2. Mobile 390x844: Hero 3D Stage ("Tap to Blink") + MobileStickyBar visibility lifecycle + Get Quote prefill
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await mobPage.waitForSelector('#home canvas', { timeout: 10000 });

    const mobileHeroState = await mobPage.evaluate(() => {
      const canvas = document.querySelector('#home canvas');
      const heroText = document.querySelector('#home')?.innerText || '';
      return {
        canvasWidth: canvas ? Math.round(canvas.getBoundingClientRect().width) : 0,
        canvasHeight: canvas ? Math.round(canvas.getBoundingClientRect().height) : 0,
        hasTapToBlinkCue: heroText.includes('Tap to Blink'),
        overflowAtHero: document.documentElement.scrollWidth > window.innerWidth,
      };
    });

    // Mid-scroll (#services): MobileStickyBar visible
    await mobPage.locator('#services').scrollIntoViewIfNeeded();
    await mobPage.waitForTimeout(450);
    const stickyAtMidScroll = await mobPage.locator('aside[aria-label="Quick contact actions"]').isVisible();
    const stickyBox = await mobPage.locator('aside[aria-label="Quick contact actions"]').boundingBox();

    // Open mobile menu -> MobileStickyBar auto-hides
    await mobPage.locator('button[aria-label="Toggle Menu"]').click();
    await mobPage.waitForTimeout(350);
    const stickyWithMenuOpen = await mobPage.locator('aside[aria-label="Quick contact actions"]').isVisible();

    // Close mobile menu -> MobileStickyBar reappears
    await mobPage.locator('button[aria-label="Toggle Menu"]').click();
    await mobPage.waitForTimeout(350);
    const stickyAfterMenuClose = await mobPage.locator('aside[aria-label="Quick contact actions"]').isVisible();

    // Scroll to #contact -> MobileStickyBar auto-hides
    await mobPage.locator('#contact').scrollIntoViewIfNeeded();
    await mobPage.waitForTimeout(450);
    const stickyAtContact = await mobPage.locator('aside[aria-label="Quick contact actions"]').isVisible();

    // Scroll to footer -> MobileStickyBar auto-hides
    await mobPage.locator('footer').scrollIntoViewIfNeeded();
    await mobPage.waitForTimeout(450);
    const stickyAtFooter = await mobPage.locator('aside[aria-label="Quick contact actions"]').isVisible();

    // Scroll back to #services, change service in sticky bar & click Get Quote
    await mobPage.locator('#services').scrollIntoViewIfNeeded();
    await mobPage.waitForTimeout(450);
    await mobPage.locator('#mobile-sticky-service').selectOption('Google Ads');
    const stickyWaHref = await mobPage
      .locator('aside[aria-label="Quick contact actions"] a', { hasText: 'Chat on WhatsApp' })
      .getAttribute('href');
    await mobPage.locator('aside[aria-label="Quick contact actions"] button', { hasText: 'Get Quote' }).click();
    await mobPage.waitForTimeout(700);

    const stickyQuoteResult = await mobPage.evaluate(() => ({
      selectedService: document.querySelector('#service')?.value || null,
      activeElementId: document.activeElement?.id || null,
    }));

    await mobCtx.close();

    // 3. Verify MobileEyeVisual SVG renders cleanly as CanvasErrorBoundary fallback when WebGL is unavailable on 390x844
    const fallbackCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const fallbackPage = await fallbackCtx.newPage();
    await fallbackPage.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
        return origGetContext.call(this, type, ...args);
      };
    });
    await fallbackPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await fallbackPage.waitForTimeout(600);
    const fallbackEyeState = await fallbackPage.evaluate(() => {
      const svg = document.querySelector('#home svg[viewBox="0 0 220 220"]');
      const rect = svg ? svg.getBoundingClientRect() : null;
      return {
        mobileEyeSvgRendered: Boolean(svg),
        svgWidth: rect ? Math.round(rect.width) : 0,
        svgHeight: rect ? Math.round(rect.height) : 0,
      };
    });
    await fallbackCtx.close();

    auditData.newUxFeatures.heroAndStickyBar = {
      desktopState,
      mobileHeroState,
      stickyLifecycle: {
        stickyAtMidScroll,
        stickyBox,
        stickyWithMenuOpen,
        stickyAfterMenuClose,
        stickyAtContact,
        stickyAtFooter,
      },
      stickyWaHref,
      stickyQuoteResult,
      fallbackEyeState,
    };

    assert.equal(desktopState.stickyBarHiddenOnDesktop, true, 'MobileStickyBar must be hidden on desktop (1440x900)');
    assert.ok(desktopState.canvasWidth > 0 && desktopState.canvasHeight > 0, 'Desktop Hero 3D canvas must render');
    assert.equal(desktopState.hasMoveAndClickCue, true, 'Desktop Hero stage should show "Move & Click"');

    assert.ok(mobileHeroState.canvasWidth > 0 && mobileHeroState.canvasHeight > 0, 'Mobile Hero 3D canvas must render cleanly');
    assert.equal(mobileHeroState.hasTapToBlinkCue, true, 'Mobile Hero stage should show "Tap to Blink"');
    assert.equal(mobileHeroState.overflowAtHero, false, 'Mobile Hero stage must not overflow horizontally');

    assert.equal(stickyAtMidScroll, true, 'MobileStickyBar must be visible at mid-scroll on 390x844');
    assert.ok(stickyBox && stickyBox.width <= 390, 'MobileStickyBar must fit inside 390px viewport');
    assert.equal(stickyWithMenuOpen, false, 'MobileStickyBar must hide when mobile menu is open');
    assert.equal(stickyAfterMenuClose, true, 'MobileStickyBar must reappear when mobile menu closes');
    assert.equal(stickyAtContact, false, 'MobileStickyBar must hide when #contact is in view');
    assert.equal(stickyAtFooter, false, 'MobileStickyBar must hide when footer is in view');
    assert.ok(stickyWaHref && stickyWaHref.includes('Google%20Ads'), `MobileStickyBar WhatsApp href should include selected service, got: ${stickyWaHref}`);
    assert.equal(stickyQuoteResult.selectedService, 'Google Ads', 'MobileStickyBar Get Quote must pre-select #service');
    assert.equal(stickyQuoteResult.activeElementId, 'name', 'MobileStickyBar Get Quote must focus #name');

    assert.equal(fallbackEyeState.mobileEyeSvgRendered, true, 'MobileEyeVisual SVG fallback must render when WebGL is unavailable');
    assert.ok(fallbackEyeState.svgWidth > 0 && fallbackEyeState.svgHeight > 0, 'MobileEyeVisual SVG fallback must have valid dimensions');
  });

  it('Verifies horizontal Services track, Prev/Next controls, counter, progress bar, tab scroll reset & screenshots (Desktop 1440x900 & Mobile 390x844)', async () => {
    const viewports = [
      {
        label: 'desktop1440',
        width: 1440,
        height: 900,
        counterSelector: '#services .hidden.lg\\:flex .font-display',
        progressSelector: '#services .hidden.lg\\:flex .rounded-full > div',
        screenshotName: 'verified_services_horizontal_1440x900.png',
      },
      {
        label: 'mobile390',
        width: 390,
        height: 844,
        counterSelector: '#services .lg\\:hidden .font-display',
        progressSelector: '#services .lg\\:hidden .rounded-full > div',
        screenshotName: 'verified_services_horizontal_390x844.png',
      },
    ];

    const trackResults = {};

    for (const vp of viewports) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      page.on('pageerror', (e) => pageErrors.push(e.message));

      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await scrollThroughPage(page);

      // Frame #services controls and horizontal track cleanly below fixed header
      await page.evaluate(() => {
        const header = document.querySelector('header');
        const headerH = header ? header.getBoundingClientRect().height : 80;
        const controls = document.querySelector('#services [role="tablist"]');
        const fallback = document.querySelector('#services');
        const target = controls || fallback;
        if (target) {
          const top = target.getBoundingClientRect().top + window.scrollY - headerH - 24;
          window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
        }
      });
      await page.waitForTimeout(400);

      const readTrackState = () =>
        page.evaluate(({ counterSel, progressSel }) => {
          const track = document.querySelector('#services .services-track');
          const panel = document.querySelector('#services-panel');
          const cards = [...document.querySelectorAll('#services .service-card')];
          const prevBtn = document.querySelector('#services button[aria-label="Previous service"]');
          const nextBtn = document.querySelector('#services button[aria-label="Next service"]');
          const counterEl = document.querySelector(counterSel);
          const progressEl = document.querySelector(progressSel);

          const widths = cards.map((c) => Math.round(c.getBoundingClientRect().width));
          const heights = cards.map((c) => Math.round(c.getBoundingClientRect().height));
          const trackRect = track ? track.getBoundingClientRect() : null;
          const panelRect = panel ? panel.getBoundingClientRect() : null;
          const cs = track ? getComputedStyle(track) : null;

          return {
            display: cs ? cs.display : null,
            scrollWidth: track ? Math.round(track.scrollWidth) : 0,
            clientWidth: track ? Math.round(track.clientWidth) : 0,
            scrollLeft: track ? Math.round(track.scrollLeft) : 0,
            panelWidth: panelRect ? Math.round(panelRect.width) : 0,
            trackWidth: trackRect ? Math.round(trackRect.width) : 0,
            pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
            cardCount: cards.length,
            minWidth: widths.length ? Math.min(...widths) : 0,
            maxWidth: widths.length ? Math.max(...widths) : 0,
            widthDelta: widths.length ? Math.max(...widths) - Math.min(...widths) : 0,
            minHeight: heights.length ? Math.min(...heights) : 0,
            maxHeight: heights.length ? Math.max(...heights) : 0,
            heightDelta: heights.length ? Math.max(...heights) - Math.min(...heights) : 0,
            prevDisabled: prevBtn ? prevBtn.disabled : null,
            nextDisabled: nextBtn ? nextBtn.disabled : null,
            counterText: counterEl ? counterEl.innerText.trim() : null,
            progressWidth: progressEl ? progressEl.style.width : null,
          };
        }, { counterSel: vp.counterSelector, progressSel: vp.progressSelector });

      const initial = await readTrackState();
      await page.screenshot({ path: screenshotPath(vp.screenshotName) });

      // Click Next service twice to verify smooth horizontal scrolling & counter/progress updates
      const nextBtn = page.locator('#services button[aria-label="Next service"]');
      const prevBtn = page.locator('#services button[aria-label="Previous service"]');

      await nextBtn.click();
      await page.waitForTimeout(700);
      const afterNext1 = await readTrackState();

      await nextBtn.click();
      await page.waitForTimeout(700);
      const afterNext2 = await readTrackState();

      // Click Previous service once to verify backward scroll & counter/progress decrement
      await prevBtn.click();
      await page.waitForTimeout(700);
      const afterPrev1 = await readTrackState();

      // Switch Category Filter tab -> must reset scrollLeft to 0 and counter to 1 / 5
      await page.getByRole('tab', { name: 'Growth & Ads' }).click();
      await page.waitForTimeout(300);
      const afterFilterTab = await readTrackState();

      // Switch back to All (13) -> scrollLeft must remain 0 and counter 1 / 13
      await page.getByRole('tab', { name: 'All (13)' }).click();
      await page.waitForTimeout(300);
      const afterAllTab = await readTrackState();

      await ctx.close();

      trackResults[vp.label] = {
        initial,
        afterNext1,
        afterNext2,
        afterPrev1,
        afterFilterTab,
        afterAllTab,
        errors: [...consoleErrors, ...pageErrors],
      };

      assert.equal(initial.display, 'flex', `${vp.label}: #services .services-track must have display: flex`);
      assert.ok(initial.scrollWidth > initial.clientWidth, `${vp.label}: .services-track must be horizontally scrollable (scrollWidth=${initial.scrollWidth}, clientWidth=${initial.clientWidth})`);
      assert.equal(initial.pageOverflow, false, `${vp.label}: documentElement must have zero horizontal page overflow`);
      assert.equal(initial.widthDelta, 0, `${vp.label}: all service cards must have uniform width (delta=${initial.widthDelta})`);
      assert.equal(initial.heightDelta, 0, `${vp.label}: all service cards must have uniform height (delta=${initial.heightDelta})`);
      assert.equal(initial.scrollLeft, 0, `${vp.label}: initial scrollLeft must be 0`);
      assert.equal(initial.prevDisabled, true, `${vp.label}: Previous button must be disabled at start`);
      assert.equal(initial.nextDisabled, false, `${vp.label}: Next button must be enabled at start`);
      assert.equal(initial.counterText, '1 / 13', `${vp.label}: initial counter expected "1 / 13"`);

      assert.ok(afterNext1.scrollLeft > 0, `${vp.label}: clicking Next must scroll .services-track right`);
      assert.equal(afterNext1.prevDisabled, false, `${vp.label}: Previous button must enable after advancing`);
      assert.notEqual(afterNext1.counterText, initial.counterText, `${vp.label}: slide counter must update after clicking Next`);
      assert.ok(
        parseInt(afterNext1.progressWidth, 10) > parseInt(initial.progressWidth, 10),
        `${vp.label}: progress bar width must increase after clicking Next (${initial.progressWidth} -> ${afterNext1.progressWidth})`
      );

      assert.ok(afterNext2.scrollLeft > afterNext1.scrollLeft, `${vp.label}: second Next click must advance further`);
      assert.ok(afterPrev1.scrollLeft < afterNext2.scrollLeft, `${vp.label}: Previous button must scroll back left`);
      assert.ok(
        parseInt(afterPrev1.progressWidth, 10) < parseInt(afterNext2.progressWidth, 10),
        `${vp.label}: progress bar width must decrease after clicking Previous`
      );

      assert.equal(afterFilterTab.scrollLeft, 0, `${vp.label}: Category Filter tab must reset scrollLeft to 0`);
      assert.equal(afterFilterTab.counterText, '1 / 5', `${vp.label}: Growth & Ads tab must show "1 / 5"`);
      assert.equal(afterFilterTab.prevDisabled, true, `${vp.label}: Previous button must disable after tab reset`);

      assert.equal(afterAllTab.scrollLeft, 0, `${vp.label}: returning to All (13) tab must keep scrollLeft at 0`);
      assert.equal(afterAllTab.counterText, '1 / 13', `${vp.label}: All (13) tab must show "1 / 13"`);
      assert.equal(trackResults[vp.label].errors.length, 0, `${vp.label}: zero console/page errors allowed`);
    }

    auditData.newUxFeatures.servicesHorizontalTrack = trackResults;
  });
});
