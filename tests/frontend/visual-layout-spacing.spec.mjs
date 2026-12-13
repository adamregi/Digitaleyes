import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_URL,
  launchChromium,
  saveJson,
  screenshotPath,
  scrollThroughPage,
} from './helpers.mjs';

describe('Visual Layout, Spacing, Padding Consistency, Grid Orphans & Sticky Header Audit', () => {
  let browser;
  const auditData = {
    sections1440: [],
    splitTextRevealAtLoad: [],
    padding390: [],
    grids: {},
    anchorScroll: [],
    canvasBreakpoints: [],
    hero3dTextCheck: {},
  };

  before(async () => {
    browser = await launchChromium();
  });

  after(async () => {
    saveJson('visual-layout-results.json', auditData);
    if (browser) await browser.close();
  });

  it('Verifies Hero SplitTextReveal heading is visible on initial load (y=0) without scrolling', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    await page.screenshot({ path: screenshotPath('verified_hero_at_load_1440x900.png') });

    const heroWords = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      return [...h1.querySelectorAll('span.inline-block > span.inline-block')].map((el) => {
        const cs = getComputedStyle(el);
        return {
          word: el.innerText.trim(),
          opacity: parseFloat(cs.opacity),
          transform: cs.transform,
        };
      });
    });

    auditData.splitTextRevealAtLoad = heroWords;
    await context.close();

    const invisibleWords = heroWords.filter((w) => w.opacity < 0.9 || w.transform !== 'none');
    assert.equal(
      invisibleWords.length,
      0,
      `DEFECT: Hero H1 SplitTextReveal words remain invisible/clipped on load at y=0: ${JSON.stringify(invisibleWords)}`
    );
  });

  it('Measures section bounding boxes, vertical padding, and section-to-section gaps at 1440x900', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(page);

    const sections = await page.evaluate(() => {
      const els = [...document.querySelectorAll('main > section, main > .pin-spacer, footer')];
      return els.map((el, idx) => {
        const isPinSpacer = el.classList.contains('pin-spacer');
        const sectionEl = isPinSpacer ? el.querySelector('section') || el : el;
        const rect = el.getBoundingClientRect();
        const cs = getComputedStyle(sectionEl);
        const top = rect.top + window.scrollY;
        const bottom = rect.bottom + window.scrollY;
        return {
          index: idx,
          tag: sectionEl.tagName.toLowerCase(),
          id: sectionEl.id || (sectionEl.tagName.toLowerCase() === 'footer' ? 'footer' : `section-${idx}`),
          isPinned: isPinSpacer,
          top: Math.round(top),
          bottom: Math.round(bottom),
          height: Math.round(rect.height),
          width: Math.round(rect.width),
          paddingTop: cs.paddingTop,
          paddingBottom: cs.paddingBottom,
          opacity: parseFloat(cs.opacity),
        };
      });
    });

    for (let i = 1; i < sections.length; i++) {
      sections[i].gapFromPrevious = sections[i].top - sections[i - 1].bottom;
    }
    auditData.sections1440 = sections;

    // Capture Hero selective gradient keyword typography verification
    const h1 = page.locator('h1');
    await h1.screenshot({ path: screenshotPath('verified_hero_3d_text_1440x900.png') });
    auditData.hero3dTextCheck = await page.evaluate(() => {
      const gradWord = document.querySelector('h1 .hero-gradient-text');
      const allWords = [...document.querySelectorAll('h1 .split-word-inner')];
      const plainWord = allWords.find((w) => !w.classList.contains('hero-gradient-text'));
      if (!gradWord || !plainWord) return null;
      const gcs = getComputedStyle(gradWord);
      const pcs = getComputedStyle(plainWord);
      return {
        gradientWords: allWords.filter((w) => w.classList.contains('hero-gradient-text')).map((w) => w.textContent).join(' '),
        plainWords: allWords.filter((w) => !w.classList.contains('hero-gradient-text')).map((w) => w.textContent).join(' '),
        textTransform: getComputedStyle(document.querySelector('h1')).textTransform,
        backgroundImage: gcs.backgroundImage,
        backgroundClip: gcs.backgroundClip,
        webkitBackgroundClip: gcs.webkitBackgroundClip,
        webkitTextFillColor: gcs.webkitTextFillColor,
        textShadow: gcs.textShadow,
        plainColor: pcs.color,
      };
    });

    await context.close();

    for (const s of sections) {
      assert.equal(s.opacity, 1, `Section ${s.id} should be fully opaque after scroll (got ${s.opacity})`);
      if (s.gapFromPrevious !== undefined) {
        assert.ok(Math.abs(s.gapFromPrevious) <= 2, `Unexpected gap between sections before ${s.id}: ${s.gapFromPrevious}px`);
      }
    }
    assert.ok(auditData.hero3dTextCheck, 'Hero selective gradient keywords & plain contrast words must exist');
    assert.equal(
      auditData.hero3dTextCheck.gradientWords,
      'Grow It Digitally.',
      `Only selected keywords should use gradient styling, got: "${auditData.hero3dTextCheck.gradientWords}"`
    );
    assert.equal(
      auditData.hero3dTextCheck.plainWords,
      'You Run Your Business. We',
      `Primary heading words must remain solid crisp #FEFEFE, got: "${auditData.hero3dTextCheck.plainWords}"`
    );
    assert.ok(
      auditData.hero3dTextCheck.backgroundImage.includes('rgb(243, 46, 53)') &&
        auditData.hero3dTextCheck.backgroundImage.includes('rgb(78, 80, 222)'),
      `Hero gradient must transition #F32E35 -> #4E50DE (got: ${auditData.hero3dTextCheck.backgroundImage})`
    );
    assert.equal(
      auditData.hero3dTextCheck.backgroundClip,
      'text',
      `Hero gradient span must use background-clip: text (got: ${auditData.hero3dTextCheck.backgroundClip})`
    );
    assert.equal(
      auditData.hero3dTextCheck.textTransform,
      'uppercase',
      `Hero H1 must render uppercase to match reference hierarchy (got: ${auditData.hero3dTextCheck.textTransform})`
    );
    assert.equal(
      auditData.hero3dTextCheck.textShadow,
      'none',
      `Hero accent span should have clean typography with no textShadow collision (got: ${auditData.hero3dTextCheck.textShadow})`
    );
  });

  it('Verifies horizontal container padding consistency at mobile 390x844 (detects px-5 vs px-6 mismatch)', async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(page);

    const containers = await page.evaluate(() => {
      const list = [...document.querySelectorAll('.fluid-container, .max-w-7xl, .max-w-5xl, .max-w-4xl')];
      return list.map((el, i) => {
        const cs = getComputedStyle(el);
        const section = el.closest('section, header, footer');
        const heading = el.querySelector('h1, h2, h3, h4');
        return {
          index: i,
          parentTag: section ? section.tagName.toLowerCase() : 'unknown',
          parentId: section?.id || section?.tagName.toLowerCase() || '',
          headingPreview: heading ? heading.innerText.slice(0, 35) : '',
          paddingLeft: parseFloat(cs.paddingLeft),
          paddingRight: parseFloat(cs.paddingRight),
          className: el.className,
        };
      });
    });

    auditData.padding390 = containers;

    // Screenshot Portfolio header vs Industries header at 390x844
    const portfolioHeading = page.locator('#portfolio h2').nth(1);
    await portfolioHeading.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: screenshotPath('verified_padding_390x844.png') });

    await context.close();

    const uniqueLeftPaddings = [...new Set(containers.map((c) => c.paddingLeft))];
    // Flag if inconsistent padding exists across containers on mobile
    assert.equal(
      uniqueLeftPaddings.length,
      1,
      `DEFECT: Inconsistent mobile container horizontal padding found across sections: ${JSON.stringify(
        containers.map((c) => ({ section: c.parentId, heading: c.headingPreview, pl: c.paddingLeft, pr: c.paddingRight }))
      )}`
    );
  });

  it('Audits Services (13 cards) and Process (5 steps) grids for column orphans and card height consistency', async () => {
    // 1440x900 desktop check
    const ctxDesktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pageD = await ctxDesktop.newPage();
    await pageD.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(pageD);

    const desktopGrids = await pageD.evaluate(() => {
      function inspectGrid(containerSelector) {
        const grid = document.querySelector(containerSelector);
        if (!grid) return null;
        const cards = [...grid.children];
        const rects = cards.map((c) => c.getBoundingClientRect());
        const gridWidth = grid.getBoundingClientRect().width;
        const rows = new Map();
        for (let i = 0; i < rects.length; i++) {
          const topKey = Math.round(rects[i].top / 10) * 10;
          if (!rows.has(topKey)) rows.set(topKey, []);
          rows.get(topKey).push({ index: i, width: Math.round(rects[i].width), height: Math.round(rects[i].height) });
        }
        const rowValues = [...rows.values()];
        const rowCounts = rowValues.map((r) => r.length);
        const lastRowWidth = rowValues[rowValues.length - 1].reduce((acc, item) => acc + item.width, 0);
        const lastRowFillRatio = Number((lastRowWidth / gridWidth).toFixed(2));
        const heights = rects.map((r) => Math.round(r.height));
        return {
          totalCards: cards.length,
          columnsPerRow: rowCounts,
          lastRowCount: rowCounts[rowCounts.length - 1],
          maxColumns: Math.max(...rowCounts),
          lastRowFillRatio,
          hasOrphan: rowCounts.length > 1 && lastRowFillRatio < 0.85,
          minHeight: Math.min(...heights),
          maxHeight: Math.max(...heights),
          heightDelta: Math.max(...heights) - Math.min(...heights),
        };
      }

      return {
        servicesLg: inspectGrid('#services .services-track'),
        whyChooseLg: inspectGrid('#process .grid:nth-of-type(1), #process > div > div:nth-child(1) .grid'),
        processStepsLg: inspectGrid('#process > div > div:nth-child(2) .grid'),
        portfolioLg: inspectGrid('#portfolio .grid'),
      };
    });

    // Capture screenshot of Services horizontal track
    const lastServiceCard = pageD.locator('#services .services-track > div').last();
    await lastServiceCard.scrollIntoViewIfNeeded();
    await pageD.waitForTimeout(300);
    await pageD.screenshot({ path: screenshotPath('verified_services_grid_1440x900.png') });

    await ctxDesktop.close();

    // 768x1024 tablet check (Services 2-col orphan & Process 5-step 2-col orphan)
    const ctxTablet = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    const pageT = await ctxTablet.newPage();
    await pageT.goto(BASE_URL, { waitUntil: 'networkidle' });
    await scrollThroughPage(pageT);

    const tabletGrids = await pageT.evaluate(() => {
      function inspectGrid(containerSelector) {
        const grid = document.querySelector(containerSelector);
        if (!grid) return null;
        const cards = [...grid.children];
        const rects = cards.map((c) => c.getBoundingClientRect());
        const gridWidth = grid.getBoundingClientRect().width;
        const rows = new Map();
        for (let i = 0; i < rects.length; i++) {
          const topKey = Math.round(rects[i].top / 10) * 10;
          if (!rows.has(topKey)) rows.set(topKey, []);
          rows.get(topKey).push({ index: i, width: Math.round(rects[i].width), height: Math.round(rects[i].height) });
        }
        const rowValues = [...rows.values()];
        const rowCounts = rowValues.map((r) => r.length);
        const lastRowWidth = rowValues[rowValues.length - 1].reduce((acc, item) => acc + item.width, 0);
        const lastRowFillRatio = Number((lastRowWidth / gridWidth).toFixed(2));
        return {
          totalCards: cards.length,
          columnsPerRow: rowCounts,
          lastRowCount: rowCounts[rowCounts.length - 1],
          maxColumns: Math.max(...rowCounts),
          lastRowFillRatio,
          hasOrphan: rowCounts.length > 1 && lastRowFillRatio < 0.85,
        };
      }
      return {
        servicesMd: inspectGrid('#services .services-track'),
        processStepsMd: inspectGrid('#process > div > div:nth-child(2) .grid'),
      };
    });

    const lastStep = pageT.locator('#process > div > div:nth-child(2) .grid > div').last();
    await lastStep.scrollIntoViewIfNeeded();
    await pageT.waitForTimeout(300);
    await pageT.screenshot({ path: screenshotPath('verified_process_grid_768x1024.png') });

    await ctxTablet.close();

    auditData.grids = { desktop: desktopGrids, tablet: tabletGrids };

    assert.equal(
      desktopGrids.servicesLg.hasOrphan,
      false,
      `DEFECT: Services 3-col grid has orphan card(s) in final row: ${JSON.stringify(desktopGrids.servicesLg.columnsPerRow)}`
    );
    assert.equal(
      tabletGrids.servicesMd.hasOrphan,
      false,
      `DEFECT: Services tablet 2-col grid has orphan card(s) in final row: ${JSON.stringify(tabletGrids.servicesMd.columnsPerRow)}`
    );
    assert.equal(
      tabletGrids.processStepsMd.hasOrphan,
      false,
      `DEFECT: Process steps tablet 2-col grid has orphan card(s) in final row: ${JSON.stringify(tabletGrids.processStepsMd.columnsPerRow)}`
    );
  });

  it('Checks sticky header coverage when scrolling to each anchor section', async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const anchors = ['#about', '#services', '#process', '#portfolio', '#faq', '#contact'];
    for (const hash of anchors) {
      await page.locator(`header nav a[href="${hash}"]`).click();
      await page.waitForTimeout(1200);

      const pos = await page.evaluate((selector) => {
        const header = document.querySelector('header');
        const target = document.querySelector(selector);
        const hRect = header.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        const firstHeading = target.querySelector('h2, span');
        const fRect = firstHeading ? firstHeading.getBoundingClientRect() : tRect;
        return {
          hash: selector,
          headerBottom: Math.round(hRect.bottom),
          sectionTop: Math.round(tRect.top),
          firstHeadingTop: Math.round(fRect.top),
          isHeadingCoveredByHeader: fRect.top < hRect.bottom,
        };
      }, hash);

      auditData.anchorScroll.push(pos);
    }

    await context.close();

    for (const item of auditData.anchorScroll) {
      assert.equal(
        item.isHeadingCoveredByHeader,
        false,
        `Sticky header (${item.headerBottom}px) covers heading of ${item.hash} (top=${item.firstHeadingTop}px)`
      );
    }
  });

  it('Verifies Hero 3D sculpture canvas renders cleanly on Hero right side at mobile/tablet (<1024px) and desktop (>=1024px) without overflow', async () => {
    const checks = [
      { width: 390, height: 844 },
      { width: 1023, height: 768 },
      { width: 1024, height: 768 },
    ];
    for (const c of checks) {
      const ctx = await browser.newContext({ viewport: { width: c.width, height: c.height } });
      const page = await ctx.newPage();
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.waitForSelector('#home canvas', { timeout: 10000 });
      const state = await page.evaluate(() => {
        const canvas = document.querySelector('#home canvas');
        const h1 = document.querySelector('#home h1');
        return {
          canvasExists: Boolean(canvas),
          canvasWidth: canvas ? Math.round(canvas.getBoundingClientRect().width) : 0,
          canvasHeight: canvas ? Math.round(canvas.getBoundingClientRect().height) : 0,
          h1Visible: Boolean(h1 && h1.getBoundingClientRect().height > 0),
          overflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      });
      auditData.canvasBreakpoints.push({ ...c, ...state });
      await ctx.close();

      assert.ok(state.canvasExists && state.canvasWidth > 0 && state.canvasHeight > 0, `Hero 3D canvas must have dimensions at ${c.width}px`);
      assert.equal(state.h1Visible, true, `Hero H1 must remain visible at ${c.width}px`);
      assert.equal(state.overflow, false, `Hero banner must not cause horizontal overflow at ${c.width}px`);
    }
  });
});
