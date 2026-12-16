import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { CONTACT, PERSON } from '../data';
import { director, easeOutCubic } from '../engine/director';
import { useDirector } from '../engine/hooks';

interface ContactProps {
  backRoot: HTMLElement | null;
}

export function Contact({ backRoot }: ContactProps) {
  const backRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const emailBtnRef = useRef<HTMLAnchorElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const hasEnteredRef = useRef(false);
  const wasHiddenRef = useRef(true);

  const [region, setRegion] = useState<'india' | 'nepal'>('india');
  const [copied, setCopied] = useState(false);

  const activeRegion = CONTACT.regions[region];

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(PERSON.email).catch(() => {});
    }
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Subtle magnetic hover (<= 6px) on primary Email me pill
  useEffect(() => {
    const btn = emailBtnRef.current;
    if (!btn) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const qx = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
    const qy = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });
    const clamp6 = (v: number) => Math.max(-6, Math.min(6, v));

    const onMove = (e: PointerEvent) => {
      const r = btn.getBoundingClientRect();
      qx(clamp6((e.clientX - (r.left + r.width / 2)) * 0.16));
      qy(clamp6((e.clientY - (r.top + r.height / 2)) * 0.16));
    };
    const onLeave = () => {
      qx(0);
      qy(0);
    };

    btn.addEventListener('pointermove', onMove);
    btn.addEventListener('pointerleave', onLeave);
    return () => {
      btn.removeEventListener('pointermove', onMove);
      btn.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useDirector((state) => {
    const s = state.scenes.contact;
    if (!s) return;

    const isEntering = state.activeId === 'contact';
    if (!isEntering && wasHiddenRef.current) return;
    wasHiddenRef.current = !isEntering;

    const vw = state.vw;
    const vh = state.vh;

    if (backRef.current) {
      if (!isEntering) {
        backRef.current.style.visibility = 'hidden';
        backRef.current.style.opacity = '0';
        backRef.current.style.clipPath = 'polygon(0 0, 0 0, 0 100%, 0 100%)';
      } else if (state.inTransition) {
        const t = state.transT;
        const skew = 0.2 * vh;
        const e = -skew + (vw + 2 * skew) * t;
        backRef.current.style.visibility = 'visible';
        backRef.current.style.opacity = '1';
        backRef.current.style.clipPath = `polygon(-120px 0, ${(e + skew).toFixed(1)}px 0, ${(e - skew).toFixed(1)}px ${vh}px, -120px ${vh}px)`;
      } else {
        backRef.current.style.visibility = 'visible';
        backRef.current.style.opacity = '1';
        backRef.current.style.clipPath = 'none';
      }
    }

    const enterEase = easeOutCubic(s.enter);
    const bladeGate = isEntering ? (state.inTransition ? Math.max(0, (state.transT - 0.35) / 0.65) : 1) : 0;
    const vis = Math.min(enterEase, bladeGate);

    if (!hasEnteredRef.current && vis > 0.25) {
      hasEnteredRef.current = true;
      headlineRef.current?.classList.add('is-entered');
    }

    if (frontRef.current) {
      frontRef.current.style.opacity = vis.toFixed(3);
      frontRef.current.style.transform = `translate3d(0, ${((1 - enterEase) * 20).toFixed(1)}px, 0)`;
      frontRef.current.style.pointerEvents = vis > 0.2 ? 'auto' : 'none';
    }
  });

  return (
    <>
      {backRoot &&
        createPortal(<div ref={backRef} className="contact-back" aria-hidden="true" />, backRoot)}

      <section id="contact" className="scene scene--contact">
        <div className="scene__sticky">
          <div className="scene__inner">
            <div ref={frontRef} className="contact-front">
              <div className="contact-stage">
                {/* Left column: empty red space left of portrait, strictly above desk */}
                <div className="contact-left-col">
                  <div className="section-label section-label--light contact-eyebrow">
                    <span className="section-label__num is-white">(06)</span>
                    <span> — {CONTACT.label}</span>
                  </div>

                  <div className="contact-left-email">
                    <a
                      href={`mailto:${PERSON.email}`}
                      className="contact-email"
                      data-cursor="Write"
                    >
                      {PERSON.email}
                      <span className="contact-email__line" aria-hidden="true" />
                    </a>
                    <a
                      href={`mailto:${PERSON.email}`}
                      className="contact-email-btn contact-email-btn--inline"
                      data-cursor="Write"
                    >
                      <span>Email me ↗</span>
                    </a>
                    <button
                      type="button"
                      className="contact-copy-btn mono"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                    >
                      {copied ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>
                </div>

                {/* Right column: heading beside portrait, availability dot + primary CTA */}
                <div className="contact-right-col">
                  <h2 ref={headlineRef} className="contact-headline">
                    {CONTACT.headlineLines.map((line, idx) => (
                      <span key={line} className="contact-headline__mask">
                        <span className={`contact-headline__line contact-headline__line--${idx + 1}`}>
                          {line}
                        </span>
                      </span>
                    ))}
                  </h2>

                  <p className="contact-status">
                    <span className="contact-status__dot" aria-hidden="true" />
                    <span>Open to Data, Business &amp; Commercial Analyst roles in India and Nepal.</span>
                  </p>

                  <div className="contact-actions">
                    <a
                      ref={emailBtnRef}
                      href={`mailto:${PERSON.email}`}
                      className="contact-email-btn"
                      data-cursor="Write"
                    >
                      <span>Email me ↗</span>
                    </a>
                    <button
                      type="button"
                      className="contact-copy-pill mono"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address to clipboard"
                    >
                      {copied ? 'Copied ✓' : 'Copy email'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Opaque bottom info bar covering lower desk */}
              <div className="contact-bar">
                <div className="contact-bar__inner">
                  <div className="contact-bar__grid">
                    {/* Col 1: Region toggle + location & phone */}
                    <div className="contact-bar__col contact-bar__col--region">
                      <div className="contact-toggle" role="group" aria-label="Select region">
                        <button
                          type="button"
                          className={`contact-toggle__btn mono ${region === 'india' ? 'is-active' : ''}`}
                          onClick={() => setRegion('india')}
                        >
                          India
                        </button>
                        <button
                          type="button"
                          className={`contact-toggle__btn mono ${region === 'nepal' ? 'is-active' : ''}`}
                          onClick={() => setRegion('nepal')}
                        >
                          Nepal
                        </button>
                      </div>
                      <div className="contact-region-meta mono">
                        <span>{activeRegion.location}</span>
                        <span aria-hidden="true">·</span>
                        <a href={activeRegion.telHref} className="contact-phone-link">
                          {activeRegion.phoneDisplay}
                        </a>
                      </div>
                    </div>

                    {/* Col 2: GitHub · LinkedIn */}
                    <div className="contact-bar__col contact-bar__col--social">
                      {CONTACT.links.map((item) => (
                        <a
                          key={item.label}
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="contact-bar-link"
                          data-cursor={item.cursor}
                        >
                          <span>{item.label}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ))}
                    </div>

                    {/* Col 3: Résumé PDF + Back to top */}
                    <div className="contact-bar__col contact-bar__col--resume">
                      <a
                        href={activeRegion.resumeUrl}
                        download
                        className="contact-bar-link"
                        data-cursor="PDF"
                      >
                        <span>{activeRegion.resumeLabel}</span>
                        <span aria-hidden="true">↓</span>
                      </a>
                      <button
                        type="button"
                        className="contact-top-btn mono"
                        data-cursor="Top"
                        onClick={() => director.scrollToScene('hero')}
                      >
                        Back to top ↑
                      </button>
                    </div>
                  </div>

                  <footer className="contact-bar__foot">
                    <span className="mono">
                      © {PERSON.year} {PERSON.fullName}
                    </span>
                  </footer>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
