import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { PERSON } from '../data';
import { useDirector } from '../engine/hooks';
import { MagneticButton } from '../components/Chrome';
import { director } from '../engine/director';

interface HeroProps {
  backRoot: HTMLElement | null;
}

const RESUME_OPTIONS = [
  {
    id: 'india',
    label: 'India résumé',
    sub: `${PERSON.locationIndia} · PDF`,
    href: PERSON.resumeIndia,
    filename: 'Muskan_Chaudhary_Resume_India.pdf',
  },
  {
    id: 'nepal',
    label: 'Nepal résumé',
    sub: `${PERSON.locationNepal} · PDF`,
    href: PERSON.resumeNepal,
    filename: 'Muskan_Chaudhary_Resume_Nepal.pdf',
  },
] as const;

export function Hero({ backRoot }: HeroProps) {
  const backRef = useRef<HTMLDivElement>(null);
  const letterWrapRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const frontRef = useRef<HTMLDivElement>(null);
  const roleLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const hiLineRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const availRef = useRef<HTMLParagraphElement>(null);
  const resumeMenuRef = useRef<HTMLDetailsElement>(null);
  const resumeSummaryRef = useRef<HTMLElement>(null);
  const resumePanelRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const introAlreadyDone = Boolean(
      (window as unknown as { __portfolioIntroDone?: boolean }).__portfolioIntroDone
    );
    if (reduceMotion || introAlreadyDone) return;
    const roleLines = roleLineRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (roleLines.length) gsap.set(roleLines, { yPercent: 105 });
    const targets = [
      eyebrowRef.current,
      kickerRef.current,
      descRef.current,
      ctaRef.current,
      availRef.current,
    ].filter(Boolean);
    if (targets.length) gsap.set(targets, { y: 14 });
  }, []);

  useEffect(() => {
    if (!backRoot) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const introAlreadyDone = Boolean(
      (window as unknown as { __portfolioIntroDone?: boolean }).__portfolioIntroDone
    );
    const letters = letterRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (letters.length && !reduceMotion && !introAlreadyDone) {
      gsap.set(letters, { yPercent: 115, rotateX: -80, transformOrigin: '50% 100%' });
    }

    const runIntro = () => {
      const curLetters = letterRefs.current.filter(Boolean) as HTMLSpanElement[];
      const roleLines = roleLineRefs.current.filter(Boolean) as HTMLSpanElement[];
      if (curLetters.length) {
        gsap.to(curLetters, {
          yPercent: 0,
          rotateX: 0,
          duration: 0.72,
          stagger: 0.035,
          ease: 'expo.out',
        });
      }
      if (roleLines.length) {
        gsap.to(roleLines, {
          yPercent: 0,
          duration: 0.68,
          stagger: 0.05,
          ease: 'expo.out',
          delay: 0.03,
        });
      }
      const targets = [
        eyebrowRef.current,
        kickerRef.current,
        descRef.current,
        ctaRef.current,
        availRef.current,
      ].filter(Boolean);
      if (targets.length) {
        gsap.to(targets, {
          y: 0,
          opacity: 1,
          duration: 0.58,
          stagger: 0.03,
          ease: 'expo.out',
          delay: 0.05,
        });
      }
    };

    if (introAlreadyDone) {
      runIntro();
    }
    window.addEventListener('portfolio:intro', runIntro);
    return () => window.removeEventListener('portfolio:intro', runIntro);
  }, [backRoot]);

  const wasHiddenRef = useRef(false);
  const lastPeRef = useRef('auto');
  const lastVisRef = useRef('visible');
  const lastOpRef = useRef('');
  const lastFrontTyRef = useRef('');
  const lastHiRef = useRef('');
  const lastParallaxP = useRef(-1);

  useDirector((state) => {
    const s = state.scenes.hero;
    if (!s) return;

    const fadeOut = Math.max(0, 1 - s.exit * 2.4);
    const hidden = fadeOut <= 0.005;
    if (hidden && wasHiddenRef.current) return;
    wasHiddenRef.current = hidden;

    const nextVis = hidden ? 'hidden' : 'visible';
    const nextPe = fadeOut > 0.1 ? 'auto' : 'none';
    const nextOp = fadeOut.toFixed(3);
    const nextTy = (-s.exit * 36).toFixed(2);
    const opChanged = nextOp !== lastOpRef.current;

    if (backRef.current) {
      if (opChanged) backRef.current.style.opacity = nextOp;
      if (nextVis !== lastVisRef.current) backRef.current.style.visibility = nextVis;
    }
    if (!hidden && s.p > 0.002 && Math.abs(s.p - lastParallaxP.current) > 0.002) {
      lastParallaxP.current = s.p;
      letterWrapRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dir = idx % 2 === 0 ? 1 : -1;
        const shift = dir * 14 * s.p;
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
    }

    if (frontRef.current) {
      if (opChanged) frontRef.current.style.opacity = nextOp;
      if (nextVis !== lastVisRef.current) frontRef.current.style.visibility = nextVis;
      if (nextTy !== lastFrontTyRef.current) {
        frontRef.current.style.transform = `translate3d(0, ${nextTy}px, 0)`;
        lastFrontTyRef.current = nextTy;
      }
      if (nextPe !== lastPeRef.current) frontRef.current.style.pointerEvents = nextPe;
    }
    lastOpRef.current = nextOp;
    lastVisRef.current = nextVis;
    lastPeRef.current = nextPe;

    if (!hidden && hiLineRef.current) {
      const nextScale = Math.max(0, Math.min(1, s.p * 1.45)).toFixed(3);
      if (nextScale !== lastHiRef.current) {
        lastHiRef.current = nextScale;
        hiLineRef.current.style.transform = `scaleX(${nextScale})`;
      }
    }
  });

  const nameChars = PERSON.firstName.toUpperCase().split('');

  const closeResumeMenu = (restoreFocus = false) => {
    const details = resumeMenuRef.current;
    if (details && details.open) details.open = false;
    setMenuOpen(false);
    if (restoreFocus) resumeSummaryRef.current?.focus();
  };

  useEffect(() => {
    const summaryEl = resumeSummaryRef.current;
    if (!summaryEl) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const qx = gsap.quickTo(summaryEl, 'x', { duration: 0.65, ease: 'elastic.out(1, 0.4)' });
    const qy = gsap.quickTo(summaryEl, 'y', { duration: 0.65, ease: 'elastic.out(1, 0.4)' });
    const onMove = (e: PointerEvent) => {
      const r = summaryEl.getBoundingClientRect();
      qx((e.clientX - (r.left + r.width / 2)) * 0.35);
      qy((e.clientY - (r.top + r.height / 2)) * 0.35);
    };
    const onLeave = () => {
      qx(0);
      qy(0);
    };
    summaryEl.addEventListener('pointermove', onMove);
    summaryEl.addEventListener('pointerleave', onLeave);
    return () => {
      summaryEl.removeEventListener('pointermove', onMove);
      summaryEl.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      const details = resumeMenuRef.current;
      if (details && !details.contains(e.target as Node)) {
        details.open = false;
        setMenuOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        const details = resumeMenuRef.current;
        if (details) details.open = false;
        setMenuOpen(false);
        resumeSummaryRef.current?.focus();
        return;
      }

      const panel = resumePanelRef.current;
      if (!panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]'));
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement as HTMLAnchorElement);

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(idx + 1 + items.length) % items.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1].focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      {backRoot &&
        createPortal(
          <div ref={backRef} className="hero-back" aria-hidden="true">
            <div className="hero-back__name">
              {nameChars.map((ch, idx) => (
                <span
                  key={idx}
                  ref={(el) => {
                    letterWrapRefs.current[idx] = el;
                  }}
                  className="hero-back__letter-wrap"
                >
                  <span
                    ref={(el) => {
                      letterRefs.current[idx] = el;
                    }}
                    className="hero-back__letter"
                  >
                    {ch}
                  </span>
                </span>
              ))}
            </div>
          </div>,
          backRoot
        )}

      <section id="hero" className="scene scene--hero">
        <div className="scene__sticky">
          <div className="scene__inner">
            <div ref={frontRef} className="hero-front">
              <p ref={eyebrowRef} className="hero-eyebrow">
                Hi, I&apos;m <span className="hero-eyebrow__name">{PERSON.fullName}</span> —
              </p>

              <h1 className="hero-title" aria-label="Muskan Chaudhary — Data Analyst">
                {PERSON.roleLines.map((line, i) => (
                  <span key={line} className="hero-title__mask">
                    <span
                      ref={(el) => {
                        roleLineRefs.current[i] = el;
                      }}
                      className={`hero-title__line ${i === 1 ? 'is-red' : ''}`}
                    >
                      {line}
                    </span>
                    {i === 0 && <span className="sr-only"> </span>}
                  </span>
                ))}
              </h1>

              <p ref={kickerRef} className="hero-kicker mono">
                {PERSON.roleKicker}
              </p>

              <div ref={descRef} className="hero-desc-wrap">
                <p className="hero-desc">{PERSON.tagline}</p>
                <span ref={hiLineRef} className="hero-desc__underline" aria-hidden="true" />
              </div>

              <div ref={ctaRef} className="hero-cta">
                <MagneticButton
                  variant="red"
                  cursorLabel="Go"
                  onClick={() => director.scrollToScene('work')}
                >
                  See my work ↘
                </MagneticButton>
                <details
                  ref={resumeMenuRef}
                  className="resume-menu"
                  onToggle={(e) => {
                    const el = e.currentTarget;
                    const nextOpen = el.open;
                    if (nextOpen) {
                      document.querySelectorAll<HTMLDetailsElement>('details.resume-menu[open]').forEach((other) => {
                        if (other !== el) other.open = false;
                      });
                    }
                    setMenuOpen(nextOpen);
                  }}
                >
                  <summary
                    ref={resumeSummaryRef}
                    className="mag-btn mag-btn--outline resume-menu__trigger"
                    aria-label="Download résumé"
                    data-cursor="Choose"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        const details = resumeMenuRef.current;
                        if (details && !details.open) {
                          details.open = true;
                          setMenuOpen(true);
                        }
                        requestAnimationFrame(() => {
                          const items = resumePanelRef.current?.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]');
                          if (!items || !items.length) return;
                          (e.key === 'ArrowUp' ? items[items.length - 1] : items[0]).focus();
                        });
                      }
                    }}
                  >
                    <span className="mag-btn__fill" aria-hidden="true" />
                    <span className="mag-btn__viewport">
                      <span className="mag-btn__roll">
                        <span>Download résumé</span>
                        {mounted && <span aria-hidden="true">Download résumé</span>}
                      </span>
                    </span>
                  </summary>

                  <div
                    ref={resumePanelRef}
                    className="resume-menu__panel"
                    role="menu"
                    aria-label="Choose regional résumé PDF"
                  >
                    {RESUME_OPTIONS.map((opt) => (
                      <div key={opt.id} className="resume-menu__row" role="none">
                        <a
                          href={opt.href}
                          target="_blank"
                          rel="noopener"
                          role="menuitem"
                          className="resume-menu__item-main"
                          data-cursor="Open"
                          onClick={() => closeResumeMenu()}
                        >
                          <span className="resume-menu__title">{opt.label}</span>
                          <span className="resume-menu__sub mono">{opt.sub}</span>
                        </a>
                        <a
                          href={opt.href}
                          download={opt.filename}
                          role="menuitem"
                          className="resume-menu__dl"
                          aria-label={`Download ${opt.label} PDF`}
                          title={`Download ${opt.label} PDF`}
                          data-cursor="PDF"
                          onClick={() => closeResumeMenu()}
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path
                              d="M8 2.5v7.5m0 0L4.75 6.75M8 10l3.25-3.25M3 13h10"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      </div>
                    ))}
                  </div>
                </details>
              </div>

              <p ref={availRef} className="hero-avail mono">
                {PERSON.availability}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
