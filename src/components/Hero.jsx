import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { clearPressAttributes, startPressIntro } from './pressIntro';
import './Hero.css';

const COLOUR_BAR_ITEMS = [
  { href: '#home', story: 'home', patch: 'patch--k', label: 'Home' },
  { href: '#about', story: 'about', patch: 'patch--c', label: 'About' },
  { href: '#services', story: 'services', patch: 'patch--m', label: 'Services' },
  { href: '#process', story: 'process', patch: 'patch--y', label: 'Process' },
  { href: '#portfolio', story: 'portfolio', patch: 'patch--cm', label: 'Portfolio' },
  { href: '#faq', story: 'faq', patch: 'patch--cy', label: 'FAQ' },
  { href: '#contact', story: 'contact', patch: 'patch--my', label: 'Contact' },
];

export default function Hero() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const [slabArriving, setSlabArriving] = useState(false);
  const [pressStatus, setPressStatus] = useState('');

  useEffect(() => {
    const root = sectionRef.current;
    if (reducedMotion || !root) {
      clearPressAttributes();
      return undefined;
    }

    const styles = getComputedStyle(root);
    const cyan = styles.getPropertyValue('--cyan').trim() || '#B8B8B8';
    const magenta = styles.getPropertyValue('--magenta').trim() || '#D71920';

    const animations = [];
    let slabTimer;
    let printTimer;

    // Exact CMYK registration entrance from thefold.news Base.astro h(e) + slab-block
    const runPlatePrint = () => {
      setSlabArriving(true);

      const bills = root.querySelectorAll('.bill');
      bills.forEach((el) => {
        const computed = getComputedStyle(el);
        const inkColor = computed.color;
        const n = Math.max(2, parseFloat(computed.fontSize) * 0.075);
        const r = (magColor, t) =>
          `${(-n * t).toFixed(2)}px ${(-n * 0.5 * t).toFixed(2)}px 0 ${cyan}, ` +
          `${(n * t).toFixed(2)}px ${(n * 0.5 * t).toFixed(2)}px 0 ${magColor}`;

        el.setAttribute('data-printing', '');
        const anim = el.animate(
          [
            { color: 'transparent', textShadow: r('transparent', 1), easing: 'steps(1, end)' },
            { offset: 0.24, color: 'transparent', textShadow: r(magenta, 1), easing: 'steps(1, end)' },
            { offset: 0.48, color: inkColor, textShadow: r(magenta, 1), easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' },
            { color: inkColor, textShadow: r(magenta, 0) },
          ],
          { duration: 680, fill: 'none' }
        );
        anim.onfinish = () => el.removeAttribute('data-printing');
        animations.push(anim);
      });

      slabTimer = window.setTimeout(() => {
        setSlabArriving(false);
      }, 1300);
    };

    // Exact 3D WebGL2 printing-press intro from thefold.news (press.ts + opening.ts)
    const stopPress = startPressIntro(root, {
      onStatus: setPressStatus,
      onComplete: ({ played }) => {
        printTimer = window.setTimeout(runPlatePrint, played ? 0 : 120);
      },
    });

    // Exact scroll-velocity CMYK plate slip (--slip) from thefold.news Base.astro Bi()
    const billEls = [...root.querySelectorAll('.bill')];
    let lastScrollY = window.scrollY;
    let slip = 0;
    let slipping = false;
    let slipRaf = 0;

    const updateSlip = () => {
      slipRaf = 0;
      const y = window.scrollY;
      const delta = y - lastScrollY;
      lastScrollY = y;
      const target = Math.max(-5, Math.min(5, delta * 0.09));
      slip += (target - slip) * 0.22;

      if (Math.abs(slip) > 0.3) {
        slipping = true;
        const val = slip.toFixed(2);
        billEls.forEach((el) => {
          el.setAttribute('data-slipping', '');
          el.style.setProperty('--slip', val);
        });
      } else if (slipping) {
        slipping = false;
        billEls.forEach((el) => {
          el.removeAttribute('data-slipping');
          el.style.removeProperty('--slip');
        });
      }

      if (slipping || Math.abs(delta) > 0.5) {
        slipRaf = requestAnimationFrame(updateSlip);
      }
    };

    const onScroll = () => {
      if (!slipRaf) slipRaf = requestAnimationFrame(updateSlip);
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      stopPress();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(slipRaf);
      window.clearTimeout(printTimer);
      window.clearTimeout(slabTimer);
      animations.forEach((anim) => anim.cancel());
      root.querySelectorAll('[data-printing]').forEach((el) => el.removeAttribute('data-printing'));
      billEls.forEach((el) => {
        el.removeAttribute('data-slipping');
        el.style.removeProperty('--slip');
      });
    };
  }, [reducedMotion]);

  const isArriving = slabArriving && !reducedMotion;

  return (
    <section
      ref={sectionRef}
      id="home"
      className="thefold-hero"
      data-edition="day"
      aria-label="Above the fold"
    >
      {pressStatus && (
        <div className="press-status" aria-live="polite">
          {pressStatus}
        </div>
      )}
      {/* Printer's marks, drawn once and used by reference. */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <symbol id="tf-reg" viewBox="0 0 20 20">
          <circle cx="10" cy="10" r="5.5" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M10 0v20M0 10h20" stroke="currentColor" strokeWidth="1" />
        </symbol>
        <symbol id="tf-crop" viewBox="0 0 20 20">
          <path d="M0 15.5h12M15.5 0v12" stroke="currentColor" strokeWidth="1" fill="none" />
        </symbol>
      </svg>

      {/* Press margin & colour registration bar */}
      <div className="press-margin">
        <nav className="colour-bar colour-bar--all" aria-label="Pages">
          <ul>
            {COLOUR_BAR_ITEMS.map((item) => (
              <li key={item.story}>
                <a href={item.href} data-story={item.story}>
                  <span className={`patch ${item.patch}`} />
                  <span className="label">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <svg className="reg" aria-hidden="true">
          <use href="#tf-reg" />
        </svg>
      </div>

      <div className="sheet" data-folded="">
        <svg className="crop crop--tl" aria-hidden="true"><use href="#tf-crop" /></svg>
        <svg className="crop crop--tr" aria-hidden="true"><use href="#tf-crop" /></svg>
        <svg className="crop crop--bl" aria-hidden="true"><use href="#tf-crop" /></svg>
        <svg className="crop crop--br" aria-hidden="true"><use href="#tf-crop" /></svg>

        {/* Above the fold */}
        <div className="half--top">
          <header className="flag">
            <div className="ear" data-ear="region">
              <span className="label">Serving</span>
              <span className="numeral">TN</span>
              <span className="agate">Chennai, Coimbatore &amp; Tamil Nadu.</span>
            </div>

            <h1 className="masthead">
              <a href="#home">
                <span className="visually-hidden">Digital Eyes</span>
                <span className="masthead__half masthead__half--top" aria-hidden="true">
                  Digital Eyes
                </span>
                <span className="masthead__half masthead__half--low" aria-hidden="true">
                  Digital Eyes
                </span>
              </a>
            </h1>

            <div className="ear ear--right">
              <span className="label">Agency</span>
              <span className="numeral">No.1</span>
              <span className="agate">Growth. Creativity. Technology.</span>
            </div>
          </header>

          <div className="edition-line agate">
            <span>Strategy. Creativity. Technology. Growth.</span>
            <span className="motto">SEE BEYOND. GROW BEYOND.</span>
            <span>Tamil Nadu</span>
          </div>

          <section className="band front" aria-label="Digital Eyes hero introduction">
            <header className="front__head span-6">
              <h2 id="lead-hed" className="billhed">
                <a href="#contact" aria-label="Marketing That Evolves. Businesses That Grow.">
                  <span className="billhed__wide" aria-hidden="true">
                    <span className="fit">
                      <span className="bill" style={{ '--w': 12.35 }}>
                        Marketing That Evolves.
                      </span>
                    </span>
                    <span
                      className="slab"
                      data-arrive="slab"
                      {...(isArriving ? { 'data-arriving': '' } : {})}
                    >
                      <span className="fit">
                        <span
                          className="bill"
                          style={{
                            '--w': 11.58,
                            '--a': 0.766,
                            '--d': 0.225,
                            '--l': 0.01,
                            '--r': 11.65,
                          }}
                        >
                          Businesses That Grow.
                        </span>
                      </span>
                    </span>
                  </span>

                  <span className="billhed__narrow" aria-hidden="true">
                    <span className="fit">
                      <span className="bill" style={{ '--w': 7.95 }}>
                        Marketing That
                      </span>
                    </span>
                    <span className="fit">
                      <span className="bill" style={{ '--w': 4.25 }}>
                        Evolves.
                      </span>
                    </span>
                    <span className="fit">
                      <span className="bill" style={{ '--w': 8.25 }}>
                        Businesses That
                      </span>
                    </span>
                    <span
                      className="slab"
                      data-arrive="slab"
                      {...(isArriving ? { 'data-arriving': '' } : {})}
                    >
                      <span className="fit">
                        <span
                          className="bill"
                          style={{
                            '--w': 3.2,
                            '--a': 0.766,
                            '--d': 0.225,
                            '--l': 0.01,
                            '--r': 3.25,
                          }}
                        >
                          Grow.
                        </span>
                      </span>
                    </span>
                  </span>
                </a>
              </h2>

              <div className="hero-bottom-bar">
                <p className="dek">
                  Your digital marketing agency serving Chennai, Coimbatore and across Tamil Nadu.
                </p>
                <div className="hero-actions">
                  <a href="#contact" className="hero-btn hero-btn--primary">
                    Let&apos;s Grow Together ↗
                  </a>
                  <a href="#services" className="hero-btn hero-btn--secondary">
                    Explore Services
                  </a>
                </div>
              </div>
            </header>
          </section>
        </div>
      </div>
    </section>
  );
}
