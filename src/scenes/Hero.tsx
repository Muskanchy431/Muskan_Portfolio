import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { PERSON } from '../data';
import { useDirector } from '../engine/hooks';
import { MagneticButton } from '../components/Chrome';
import { director } from '../engine/director';

interface HeroProps {
  backRoot: HTMLElement | null;
}

export function Hero({ backRoot }: HeroProps) {
  const backRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const frontRef = useRef<HTMLDivElement>(null);
  const roleLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const hiLineRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const availRef = useRef<HTMLParagraphElement>(null);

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
          duration: 1.0,
          stagger: 0.05,
          ease: 'expo.out',
        });
      }
      if (roleLines.length) {
        gsap.to(roleLines, {
          yPercent: 0,
          duration: 0.9,
          stagger: 0.07,
          ease: 'expo.out',
          delay: 0.05,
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
          duration: 0.7,
          stagger: 0.04,
          ease: 'expo.out',
          delay: 0.08,
        });
      }
    };

    if (introAlreadyDone) {
      runIntro();
    }
    window.addEventListener('portfolio:intro', runIntro);
    return () => window.removeEventListener('portfolio:intro', runIntro);
  }, [backRoot]);

  useDirector((state) => {
    const s = state.scenes.hero;
    if (!s) return;

    const fadeOut = Math.max(0, 1 - s.exit * 2.4);

    // Back giant first name: tiny alternating vertical parallax + exit fade
    if (backRef.current) {
      backRef.current.style.opacity = String(fadeOut);
      backRef.current.style.visibility = fadeOut > 0.005 ? 'visible' : 'hidden';
    }
    letterRefs.current.forEach((el, idx) => {
      if (!el) return;
      const dir = idx % 2 === 0 ? 1 : -1;
      const shift = dir * 14 * s.p;
      el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    });

    // Front column exit & reading highlighter underline
    if (frontRef.current) {
      const ty = -s.exit * 36;
      frontRef.current.style.opacity = String(fadeOut);
      frontRef.current.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
      frontRef.current.style.pointerEvents = fadeOut > 0.1 ? 'auto' : 'none';
    }

    if (hiLineRef.current) {
      const w = Math.max(0, Math.min(1, s.p * 1.45)) * 100;
      hiLineRef.current.style.width = `${w.toFixed(2)}%`;
    }
  });

  const nameChars = PERSON.firstName.toUpperCase().split('');

  return (
    <>
      {backRoot &&
        createPortal(
          <div ref={backRef} className="hero-back" aria-hidden="true">
            <div className="hero-back__name">
              {nameChars.map((ch, idx) => (
                <span key={idx} className="hero-back__letter-wrap">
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

              <h1 className="hero-title">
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
                <MagneticButton
                  variant="outline"
                  href={PERSON.resumeIndia}
                  download
                  cursorLabel="PDF"
                >
                  Download résumé
                </MagneticButton>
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
