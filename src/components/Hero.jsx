import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { clearPressAttributes, startPressIntro } from './pressIntro';
import './Hero.css';

const COLOUR_BAR_ITEMS = [
  { href: '#home', story: 'fold', patch: 'patch--k', label: 'Fold' },
  { href: '#services', story: 'web', patch: 'patch--c', label: 'Web' },
  { href: '#about', story: 'markup', patch: 'patch--m', label: 'Markup' },
  { href: '#process', story: 'leading', patch: 'patch--y', label: 'Leading' },
  { href: '#portfolio', story: 'cut-and-paste', patch: 'patch--cm', label: 'Cut and paste' },
  { href: '#faq', story: 'puzzles', patch: 'patch--cy', label: 'Puzzles' },
  { href: '#contact', story: 'colophon', patch: 'patch--my', label: 'Colophon' },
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
    const cyan = styles.getPropertyValue('--cyan').trim() || '#62bddb';
    const magenta = styles.getPropertyValue('--magenta').trim() || '#e791ad';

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
      data-edition="night"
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
            <div className="ear" data-ear="weather">
              <span className="label">Weather</span>
              <span className="numeral">27°</span>
              <span className="agate">Pallāvaram. Clear. No rain in sight.</span>
            </div>

            <h1 className="masthead">
              <a href="#home">
                <span className="visually-hidden">The Fold</span>
                <span className="masthead__half masthead__half--top" aria-hidden="true">
                  The Fold
                </span>
                <span className="masthead__half masthead__half--low" aria-hidden="true">
                  The Fold
                </span>
              </a>
            </h1>

            <div className="ear ear--right">
              <span className="label">Edition</span>
              <span className="numeral">No.1</span>
              <span className="agate">Free. Unfold to read.</span>
            </div>
          </header>

          <div className="edition-line agate">
            <span>Saturday 26 December 2026</span>
            <span className="motto">Every story true. None of it new.</span>
            <span>First edition</span>
          </div>

          <section className="band front" aria-label="Above the fold">
            <header className="front__head span-6">
              <h2 id="lead-hed" className="billhed">
                <a href="#about" aria-label="Best stories move to the top half">
                  <span className="billhed__wide" aria-hidden="true">
                    <span className="fit">
                      <span className="bill" style={{ '--w': 5.894 }}>
                        Best stories move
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
                            '--w': 4.65,
                            '--a': 0.766,
                            '--d': 0.225,
                            '--l': 0.01,
                            '--r': 4.707,
                          }}
                        >
                          to the top half
                        </span>
                      </span>
                    </span>
                  </span>

                  <span className="billhed__narrow" aria-hidden="true">
                    <span className="fit">
                      <span className="bill" style={{ '--w': 3.838 }}>
                        Best stories
                      </span>
                    </span>
                    <span className="fit">
                      <span className="bill" style={{ '--w': 3.956 }}>
                        move to the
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
                            '--w': 2.602,
                            '--a': 0.766,
                            '--d': 0.225,
                            '--l': 0.01,
                            '--r': 2.659,
                          }}
                        >
                          top half
                        </span>
                      </span>
                    </span>
                  </span>
                </a>
              </h2>
              <p className="dek">
                Papers go on sale folded, and editors notice what shows
              </p>
            </header>
          </section>
        </div>
      </div>
    </section>
  );
}
