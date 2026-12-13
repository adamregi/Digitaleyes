import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_URL,
  launchChromium,
  saveJson,
  screenshotPath,
  scrollThroughPage,
} from './helpers.mjs';

describe('Navigation, Mobile Menu, Anchor Links, Social & Footer Audit', () => {
  let browser;
  const auditData = {
    headerLinks: [],
    mobileMenu: {},
    allAnchors: [],
    footer: {},
  };

  before(async () => {
    browser = await launchChromium();
  });

  after(async () => {
    saveJson('navigation-footer-results.json', auditData);
    if (browser) await browser.close();
  });

  it('Header logo and desktop nav links exist and resolve to valid sections', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const headerInfo = await page.evaluate(() => {
      const links = [...document.querySelectorAll('header a')].map((a) => ({
        text: a.innerText.replace(/\s+/g, ' ').trim(),
        href: a.getAttribute('href'),
        targetExists:
          a.getAttribute('href') === '#'
            ? true
            : Boolean(document.querySelector(a.getAttribute('href'))),
      }));
      return links;
    });

    const allPageAnchors = await page.evaluate(() => {
      return [...document.querySelectorAll('a[href]')].map((a) => {
        const href = a.getAttribute('href');
        let targetExists = true;
        if (href && href.startsWith('#') && href.length > 1) {
          targetExists = Boolean(document.querySelector(href));
        }
        return {
          text: a.innerText.replace(/\s+/g, ' ').trim(),
          href,
          targetExists,
          location: a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : 'main',
        };
      });
    });

    auditData.headerLinks = headerInfo;
    auditData.allAnchors = allPageAnchors;

    await context.close();

    assert.ok(headerInfo.length >= 8, `Expected at least 8 header links (logo + 6 nav + CTA), got ${headerInfo.length}`);
    for (const a of allPageAnchors) {
      assert.ok(a.targetExists, `Broken anchor target: ${a.href} (${a.text})`);
    }
  });

  it('Mobile hamburger menu opens, closes on link click, Escape key, and toggle button (390x844)', async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const toggleBtn = page.locator('button[aria-label="Toggle Menu"]');
    const mobileNav = page.locator('#mobile-nav');
    await toggleBtn.click();
    await mobileNav.waitFor({ state: 'visible', timeout: 2500 });
    // Wait for Framer Motion 0.28s height: 0 -> auto expansion to settle
    await page.waitForFunction(
      () => (document.querySelector('#mobile-nav')?.getBoundingClientRect().height || 0) >= 700,
      null,
      { timeout: 1500 }
    ).catch(() => {});

    const ariaExpandedWhenOpen = await toggleBtn.getAttribute('aria-expanded');
    const mobileLinksCount = await page.locator('#mobile-nav a').count();
    const drawerHeight = await mobileNav.evaluate((el) => Math.round(el.getBoundingClientRect().height));
    await page.screenshot({ path: screenshotPath('mobile_menu_open_390x844.png') });

    // Close via link click
    await page.locator('#mobile-nav a[href="#services"]').click();
    await mobileNav.waitFor({ state: 'detached', timeout: 2500 }).catch(() => {});
    const closedAfterLinkClick = (await mobileNav.count()) === 0;

    // Re-open and test Escape key
    await page.evaluate(() => window.scrollTo(0, 0));
    await toggleBtn.click();
    await mobileNav.waitFor({ state: 'visible', timeout: 2500 });
    // Wait for Framer Motion 0.28s height: 0 -> auto expansion to settle
    await page.waitForFunction(
      () => (document.querySelector('#mobile-nav')?.getBoundingClientRect().height || 0) >= 700,
      null,
      { timeout: 1500 }
    ).catch(() => {});
    await page.keyboard.press('Escape');
    await mobileNav.waitFor({ state: 'detached', timeout: 2500 }).catch(() => {});
    const closedAfterEscape = (await mobileNav.count()) === 0;

    // Re-open and test morphing 2-line hamburger toggle close
    await toggleBtn.click();
    await mobileNav.waitFor({ state: 'visible', timeout: 2500 });
    // Wait for Framer Motion 0.28s height: 0 -> auto expansion to settle
    await page.waitForFunction(
      () => (document.querySelector('#mobile-nav')?.getBoundingClientRect().height || 0) >= 700,
      null,
      { timeout: 1500 }
    ).catch(() => {});
    await toggleBtn.click();
    await mobileNav.waitFor({ state: 'detached', timeout: 2500 }).catch(() => {});
    const closedAfterToggleClick = (await mobileNav.count()) === 0;
    const ariaExpandedWhenClosed = await toggleBtn.getAttribute('aria-expanded');

    const ariaExpandedPresent = ariaExpandedWhenOpen === 'true' && ariaExpandedWhenClosed === 'false';

    auditData.mobileMenu = {
      mobileLinksCount,
      drawerHeight,
      closedAfterLinkClick,
      closedAfterEscape,
      closedAfterToggleClick,
      ariaExpandedWhenOpen,
      ariaExpandedWhenClosed,
      ariaExpandedPresent,
    };

    await context.close();

    assert.equal(mobileLinksCount, 7, `Expected 7 links inside mobile menu, got ${mobileLinksCount}`);
    assert.ok(drawerHeight >= 700, `Expected full-screen editorial mobile drawer (>=700px at 844px height), got ${drawerHeight}px`);
    assert.ok(closedAfterLinkClick, 'Mobile menu must close when clicking a nav link');
    assert.ok(closedAfterEscape, 'DEFECT: Mobile menu does not close when pressing Escape');
    assert.ok(closedAfterToggleClick, 'DEFECT: Mobile menu does not close when clicking the toggle button');
    assert.ok(ariaExpandedPresent, 'DEFECT: Mobile menu toggle button must expose aria-expanded="true"/"false"');
  });

  it('Audits Footer columns, social media links/icons, legal links, and contact placeholders', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(page);

    const footerEl = page.locator('footer');
    await footerEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await footerEl.screenshot({ path: screenshotPath('verified_footer_social_legal_1440x900.png') });

    const footerAudit = await page.evaluate(() => {
      const footer = document.querySelector('footer');
      const columns = footer.querySelectorAll('.grid > div').length;
      const quickLinks = [...footer.querySelectorAll('a')].map((a) => ({
        text: a.innerText.trim(),
        href: a.getAttribute('href'),
      }));

      // Inspect Follow Us block
      const followHeading = [...footer.querySelectorAll('h4')].find((h) => /follow us/i.test(h.innerText));
      const followContainer = followHeading ? followHeading.parentElement : null;
      const socialLinks = followContainer ? followContainer.querySelectorAll('a').length : 0;
      const socialSvgs = followContainer ? followContainer.querySelectorAll('svg').length : 0;
      const socialText = followContainer ? followContainer.innerText.trim() : '';

      // Inspect Legal links
      const bottomBar = footer.lastElementChild?.lastElementChild;
      const legalSpans = bottomBar ? [...bottomBar.querySelectorAll('span')].map((s) => s.innerText.trim()) : [];
      const legalLinks = bottomBar ? bottomBar.querySelectorAll('a, button').length : 0;

      // Inspect Contact section phone & email links
      const contactSection = document.querySelector('#contact');
      const contactText = contactSection ? contactSection.innerText : '';
      const hasPlaceholderPhone = /\+91\s*99999\s*99999/.test(contactText);
      const telLinks = contactSection ? contactSection.querySelectorAll('a[href^="tel:"]').length : 0;
      const mailtoLinks = contactSection ? contactSection.querySelectorAll('a[href^="mailto:"]').length : 0;

      return {
        columns,
        quickLinksCount: quickLinks.length,
        quickLinks,
        socialLinks,
        socialSvgs,
        socialText,
        legalSpans,
        legalLinks,
        hasPlaceholderPhone,
        telLinks,
        mailtoLinks,
      };
    });

    // Verify Privacy Policy & Terms & Conditions legal modals open and close cleanly
    const privacyBtn = page.locator('footer button', { hasText: 'Privacy Policy' });
    await privacyBtn.click();
    await page.waitForTimeout(200);
    const dialog = page.locator('[role="dialog"][aria-modal="true"]');
    const privacyDialogVisible = await dialog.isVisible();
    const privacyTitle = privacyDialogVisible ? (await dialog.locator('#legal-modal-title').innerText()).trim() : '';
    if (privacyDialogVisible) {
      await page.screenshot({ path: screenshotPath('verified_footer_legal_modal_1440x900.png') });
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    const closedAfterEsc = (await dialog.count()) === 0;

    const termsBtn = page.locator('footer button', { hasText: 'Terms & Conditions' });
    await termsBtn.click();
    await page.waitForTimeout(200);
    const termsDialogVisible = await dialog.isVisible();
    const termsTitle = termsDialogVisible ? (await dialog.locator('#legal-modal-title').innerText()).trim() : '';
    await page.locator('[role="dialog"] button[aria-label="Close modal"]').click();
    await page.waitForTimeout(200);
    const closedAfterCloseBtn = (await dialog.count()) === 0;

    footerAudit.legalModals = {
      privacyDialogVisible,
      privacyTitle,
      closedAfterEsc,
      termsDialogVisible,
      termsTitle,
      closedAfterCloseBtn,
    };

    auditData.footer = footerAudit;
    await context.close();

    assert.equal(footerAudit.columns, 4, 'Footer should have 4 columns');
    assert.ok(footerAudit.socialLinks >= 4, `DEFECT: Footer "Follow Us" has ${footerAudit.socialLinks} clickable social links (plain text: "${footerAudit.socialText}")`);
    assert.ok(footerAudit.socialSvgs >= 4, `Footer "Follow Us" must render SVG icons (found ${footerAudit.socialSvgs})`);
    assert.ok(footerAudit.legalLinks >= 2, `DEFECT: Footer legal items (${footerAudit.legalSpans.join(', ')}) are non-interactive spans, not links/buttons`);
    assert.equal(footerAudit.hasPlaceholderPhone, false, 'Contact section must not show placeholder +91 99999 99999');
    assert.ok(footerAudit.telLinks >= 1, 'Contact section must contain a clickable tel: link');
    assert.ok(footerAudit.mailtoLinks >= 1, 'Contact section must contain a clickable mailto: link');
    assert.equal(privacyDialogVisible, true, 'Privacy Policy modal must open on click');
    assert.equal(privacyTitle, 'Privacy Policy');
    assert.equal(closedAfterEsc, true, 'Legal modal must close on Escape');
    assert.equal(termsDialogVisible, true, 'Terms & Conditions modal must open on click');
    assert.equal(termsTitle, 'Terms & Conditions');
    assert.equal(closedAfterCloseBtn, true, 'Legal modal must close on Close button click');
  });
});
