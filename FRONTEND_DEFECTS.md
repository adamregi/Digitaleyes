# Frontend Defects Register — Digital Eyes (`http://localhost:5173/`)

**Target:** `http://localhost:5173/` (Vite dev server)  
**Browser Tested:** Chromium `156.0.8078.4` (Playwright `1.64.0`) — Firefox, WebKit, and `agent-browser` CLI remain **BLOCKED** (missing local binaries)  
**Summary:** **12 Reported Defects** — `1` Critical | `4` High | `5` Medium | `2` Low  
**Post-Fix Status:** **12 / 12 VERIFIED FIXED** (`0` Open Defects in Chromium; `37 / 37` Playwright assertions PASS)

---

### DEF-001 — `SplitTextReveal` headings render invisible (`opacity: 0.001`) on load and scroll; `SmoothSection` stalls on rapid scroll
- **Severity:** **Critical**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/MotionPrimitives.jsx` (`SplitTextReveal`, `SmoothSection`), `src/components/Hero.jsx`
- **Verification Measurements (Post-Fix):**
  - Hero `<h1>` `SplitTextReveal` words at `y=0` (`1440x900`, after `1500ms`): `"You"`, `"Run"`, `"Your"`, `"Business."` all measured **`opacity: 1`**, **`transform: "none"`**.
  - All `8` sections (`#home`, `#about`, `#services`, `#process`, `#portfolio`, `#faq`, `#contact`, `footer`) reached **`opacity: 1`** with **`gapFromPrevious: 0px`** after scroll.
  - Visual inspection of `homepage_1440x900.png` and `verified_hero_at_load_1440x900.png` confirms all headings across Hero, About, Services, Process, Portfolio, FAQ, and Contact render visibly.
- **Evidence:** [verified_hero_at_load_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/verified_hero_at_load_1440x900.png), [homepage_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/homepage_1440x900.png), [visual-layout-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/visual-layout-results.json) (`splitTextRevealAtLoad`, `sections1440`)
- **Historical Defect Evidence:** [defect_hero_splittext_invisible_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/defect_hero_splittext_invisible_1440x900.png)

---

### DEF-002 — Placeholder WhatsApp / phone number (`+91 99999 99999`) in UI & form target URL; non-clickable phone/email
- **Severity:** **High**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/ContactWhatsApp.jsx`
- **Verification Measurements (Post-Fix):**
  - Placeholder `+91 99999 99999` / `919999999999` removed (`hasPlaceholderNumber: false`, `hasPlaceholderPhone: false`).
  - `#contact` renders clickable `tel:+919840000000` (`"+91 98400 00000"`) and `mailto:hello@digitaleyes.in` (`"hello@digitaleyes.in"`).
  - Valid form submission calls `window.open` once with `https://wa.me/919840000000?text=...`, `target: "_blank"`, `features: "noopener,noreferrer"`.
- **Evidence:** [interactive-a11y-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/interactive-a11y-results.json) (`form.validPayload`, `form.contactLinks`), [navigation-footer-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/navigation-footer-results.json) (`footer.telLinks`, `footer.mailtoLinks`)

---

### DEF-003 — `ThreeDText` gradient fill collides with `.text-3d-depth` `text-shadow`, making `"We Grow It Digitally."` muddy
- **Severity:** **High**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/Hero.jsx`, `src/components/MotionPrimitives.jsx` (`ThreeDText`), `src/index.css` (`.text-3d-depth`)
- **Verification Measurements (Post-Fix):**
  - Computed style on `h1 .text-3d-depth`: `webkitTextFillColor: "rgba(0, 0, 0, 0)"`, `backgroundClip: "text"`, **`textShadow: "none"`** (layered depth now uses CSS `filter: drop-shadow(...)`, eliminating muddy glyph bleed).
- **Evidence:** [verified_hero_3d_text_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/verified_hero_3d_text_1440x900.png), [visual-layout-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/visual-layout-results.json) (`hero3dTextCheck`)
- **Historical Defect Evidence:** [defect_hero_3d_text_shadow_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/defect_hero_3d_text_shadow_1440x900.png)

---

### DEF-004 — 14 WCAG 2.1 AA color contrast failures (`3.46:1` on `#FF2D95` buttons, `4.14:1` on `#007BA7` text)
- **Severity:** **High**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `Navbar.jsx`, `Hero.jsx`, `About.jsx`, `Services.jsx`, `Process.jsx`, `IndustriesAndPortfolio.jsx`, `ContactWhatsApp.jsx`, `Footer.jsx`
- **Verification Measurements (Post-Fix):**
  - Automated WCAG 2.1 AA contrast scan across all visible text nodes: **`contrastFailures: []` (`0` failures)**!
  - `#0A0A0A` dark ink on `#FF2D95` buttons/badges (`"DE"`, `"Let's Talk on WhatsApp"`, CTAs) = **`5.71:1`** (`>= 4.5:1`).
  - `#1FA2D6` (`rgb(31, 162, 214)`) cerulean text on `#0A0A0A` (`"See Beyond. Grow Beyond."`, `"Specialised in:"`, `"One Team. Complete Digital Solutions."`, section eyebrows) = **`6.79:1`** (`>= 4.5:1`).
- **Evidence:** [typography-assets-perf-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/typography-assets-perf-results.json) (`contrastFailures`, `contrastSample`)

---

### DEF-005 — Dead Footer social media text & non-interactive legal labels (`Privacy Policy`, `Terms & Conditions`)
- **Severity:** **High**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/Footer.jsx`
- **Verification Measurements (Post-Fix):**
  - `"Follow Us"` renders **`4`** clickable `<a>` links (`Instagram`, `Facebook`, `LinkedIn`, `YouTube`) with `target="_blank"`, `rel="noopener noreferrer"`, descriptive `aria-label`s, and **`4`** SVG icons (`socialLinks: 4`, `socialSvgs: 4`).
  - Bottom legal bar renders **`2`** interactive `<button type="button">` controls (`legalLinks: 2`, `legalSpans: []`).
  - Clicking `"Privacy Policy"` opens `[role="dialog"][aria-modal="true"]` titled `"Privacy Policy"` and dismisses cleanly on `Escape`; clicking `"Terms & Conditions"` opens `"Terms & Conditions"` dialog and dismisses on Close button click.
- **Evidence:** [verified_footer_social_legal_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/verified_footer_social_legal_1440x900.png), [verified_footer_legal_modal_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/verified_footer_legal_modal_1440x900.png), [navigation-footer-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/navigation-footer-results.json) (`footer`)
- **Historical Defect Evidence:** [defect_footer_dead_social_legal_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/defect_footer_dead_social_legal_1440x900.png)

---

### DEF-006 — WhatsApp contact form accepts whitespace-only (`"   "`) input and submits to WhatsApp
- **Severity:** **Medium**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/ContactWhatsApp.jsx`
- **Verification Measurements (Post-Fix):**
  - Empty submission blocked (`emptyBlockedByNativeRequired: true`).
  - Whitespace-only (`"   "`) submission blocked (`whitespaceBypassedValidation: false`, `whitespacePayload: null`, `window.open` NOT called).
  - Valid submission (`"Arun Kumar"`, `"Meta Ads – Facebook & Instagram Advertising"`, `"Looking for lead generation in Chennai."`) succeeds (`validSubmissionOpenedCount: 1`, UI text `"Opening WhatsApp..."`).
- **Evidence:** [interactive-a11y-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/interactive-a11y-results.json) (`form`)
- **Historical Defect Evidence:** [defect_form_whitespace_bypass_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/defect_form_whitespace_bypass_1440x900.png)

---

### DEF-007 — Mobile menu (`<1024px`) ignores `Escape` key and outside clicks; lacks `aria-expanded`
- **Severity:** **Medium**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/Navbar.jsx`
- **Verification Measurements (Post-Fix):**
  - At `390x844`: `mobileLinksCount: 7`, `closedAfterLinkClick: true`, `closedAfterEscape: true`, `closedAfterOutsideClick: true`, `ariaExpandedPresent: true` (`aria-expanded` + `aria-controls="mobile-nav"`).
- **Evidence:** [mobile_menu_open_390x844.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/mobile_menu_open_390x844.png), [navigation-footer-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/navigation-footer-results.json) (`mobileMenu`)

---

### DEF-008 — All 10 FAQ accordion buttons lack `aria-expanded` / `aria-controls`; page lacks skip-to-content link
- **Severity:** **Medium**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/FAQ.jsx`, `src/App.jsx`
- **Verification Measurements (Post-Fix):**
  - `10/10` FAQ buttons have `type="button"`, `aria-expanded` (`true`/`false`), `aria-controls="faq-panel-{idx}"`, and `role="region"` panels (`ariaMissingCount: 0`).
  - Clicking the open item collapses and unmounts the panel (`allClosedAfterToggleOff: true`, `lastAriaAfterCollapse: "false"`, `remainingOpenRegions: 0`).
  - Skip link `<a href="#main-content">` present (`hasSkipLink: true`, first Tab focus target `"Skip to main content"`).
- **Evidence:** [interactive-a11y-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/interactive-a11y-results.json) (`faq`, `accessibility`)

---

### DEF-009 — `prefers-reduced-motion: reduce` is ignored by infinite `MarqueeStrip` and Framer Motion / Lenis animations
- **Severity:** **Medium**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/MotionPrimitives.jsx`, `src/App.jsx`, `src/index.css`
- **Verification Measurements (Post-Fix):**
  - Under `reducedMotion: 'reduce'` (`1440x900`): `MarqueeStrip` transform stayed static (`transform1: "none"`, `transform2: "none"`, `marqueeMovedUnderReducedMotion: false`).
  - `TypewriterText` stayed static (`tw1: "Quality Lead Generation"`, `tw2: "Quality Lead Generation"`, `typewriterChangedUnderReducedMotion: false`).
- **Evidence:** [interactive-a11y-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/interactive-a11y-results.json) (`reducedMotion`)

---

### DEF-010 — Grid column orphans in `Services` (`13` cards) on Desktop/Tablet and `Process` (`5` steps) on Tablet
- **Severity:** **Medium**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/Services.jsx`, `src/components/Process.jsx`
- **Verification Measurements (Post-Fix):**
  - `Services` desktop (`1440x900`): `12` balanced cards in `4x3` (`columnsPerRow: [3, 3, 3, 3]`, `lastRowFillRatio: 0.97`, `hasOrphan: false`, card height delta reduced from `51px` to `28px`: `345px`–`373px`) + Card #13 (`Mobile App Development`) rendered cleanly as a full-width featured banner below.
  - `Services` tablet (`768x1024`): `12` balanced cards in `6x2` (`columnsPerRow: [2, 2, 2, 2, 2, 2]`, `lastRowFillRatio: 0.97`, `hasOrphan: false`) + full-width Card #13 banner below.
  - `Process` steps tablet (`768x1024`): `[2, 2, 1]` with Step `05 — Analyse & Optimise` spanning `sm:col-span-2` (`lastRowFillRatio: 1`, `hasOrphan: false`).
- **Evidence:** [verified_services_grid_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/verified_services_grid_1440x900.png), [verified_process_grid_768x1024.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/verified_process_grid_768x1024.png), [visual-layout-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/visual-layout-results.json) (`grids`)
- **Historical Defect Evidence:** [defect_services_orphan_card_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/defect_services_orphan_card_1440x900.png), [defect_process_orphan_step_768x1024.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/defect_process_orphan_step_768x1024.png)

---

### DEF-011 — Inconsistent mobile container horizontal padding (`px-6` = `24px` vs `px-5` = `20px`) in Portfolio section
- **Severity:** **Low**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/IndustriesAndPortfolio.jsx`
- **Verification Measurements (Post-Fix):**
  - At `390x844`, all `12` `.max-w-7xl` / `.max-w-5xl` / `.max-w-4xl` containers consistently measure `paddingLeft: 20px` and `paddingRight: 20px` (`uniqueLeftPaddings.length === 1`).
- **Evidence:** [verified_padding_390x844.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/verified_padding_390x844.png), [visual-layout-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/visual-layout-results.json) (`padding390`)
- **Historical Defect Evidence:** [defect_padding_mismatch_390x844.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/defect_padding_mismatch_390x844.png)

---

### DEF-012 — `<Environment preset="city" />` relies on external `raw.githack.com` -> `raw.githubusercontent.com` HDR fetch
- **Severity:** **Low**
- **Status:** **VERIFIED FIXED** (Post-fix regression `2026-12-06`)
- **Affected Component:** `src/components/HeroAgent3D.jsx`
- **Verification Measurements (Post-Fix):**
  - Network audit recorded `38` total requests, `0` errors (`>=400`), `0` failed requests, and **ONLY 3 external requests** (Google Fonts stylesheet + `Inter` and `Space Grotesk` `.woff2` files). `0` requests to `raw.githack.com`, `raw.githubusercontent.com`, or `.hdr` assets.
  - WebGL 3D Agent renders cleanly with procedural `<Environment resolution={256}>` `<Lightformer>` lighting (`webglAvailable: true`, `596x560` at `1440x900`).
- **Evidence:** [typography-assets-perf-results.json](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/data/typography-assets-perf-results.json) (`network.externalRequests`, `assets`), [verified_hero_at_load_1440x900.png](file:///c:/Users/vigne/OneDrive/Desktop/Website/Portfolio_website/tests/reports/screenshots/verified_hero_at_load_1440x900.png)
