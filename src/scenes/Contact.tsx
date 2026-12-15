import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CONTACT, PERSON } from '../data';
import { director, easeOutCubic } from '../engine/director';
import { useDirector } from '../engine/hooks';

interface ContactProps {
  backRoot: HTMLElement | null;
}

export function Contact({ backRoot }: ContactProps) {
  const backRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const [region, setRegion] = useState<'india' | 'nepal'>('india');
  const [copied, setCopied] = useState(false);

  const activeRegion = CONTACT.regions[region];

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(PERSON.email).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const wasHiddenRef = useRef(true);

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

    if (headlineRef.current) {
      headlineRef.current.style.opacity = vis.toFixed(3);
      headlineRef.current.style.transform = `translate3d(0, ${((1 - enterEase) * 40).toFixed(1)}px, 0)`;
    }

    if (frontRef.current) {
      frontRef.current.style.opacity = vis.toFixed(3);
      frontRef.current.style.transform = `translate3d(0, ${((1 - enterEase) * 28).toFixed(1)}px, 0)`;
      frontRef.current.style.pointerEvents = vis > 0.2 ? 'auto' : 'none';
    }
  });

  return (
    <>
      {backRoot &&
        createPortal(
          <div ref={backRef} className="contact-back" aria-hidden="true">
            <div ref={headlineRef} className="contact-back__headline">
              {CONTACT.headlineLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </div>
          </div>,
          backRoot
        )}

      <section id="contact" className="scene scene--contact">
        <div className="scene__sticky">
          <div className="scene__inner">
            <div ref={frontRef} className="contact-front">
              <h2 className="sr-only">Contact Muskan Chaudhary</h2>
              <div className="contact-grid">
                <div className="contact-email-col">
                  <div className="section-label section-label--light">
                    <span className="section-label__num is-white">(06)</span>
                    <span> — {CONTACT.label}</span>
                  </div>

                  <p className="contact-open mono">Open to roles · {CONTACT.availability}</p>

                  <div className="contact-email-row">
                    <a
                      href={`mailto:${PERSON.email}`}
                      className="contact-email"
                      data-cursor="Write"
                    >
                      {PERSON.email}
                      <span className="contact-email__line" aria-hidden="true" />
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

                  <div className="contact-region-box">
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
                </div>

                <div className="contact-links-col">
                  {CONTACT.links.map((item) => (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="contact-link-row"
                      data-cursor={item.cursor}
                    >
                      <span>{item.label}</span>
                      <span className="contact-link-row__arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  ))}
                  {/* TODO(Muskan): Place Muskan_Chaudhary_Resume_India.pdf and Muskan_Chaudhary_Resume_Nepal.pdf inside public/ */}
                  <a
                    href={activeRegion.resumeUrl}
                    download
                    className="contact-link-row"
                    data-cursor="PDF"
                  >
                    <span>{activeRegion.resumeLabel}</span>
                    <span className="contact-link-row__arrow" aria-hidden="true">
                      ↓
                    </span>
                  </a>
                </div>
              </div>

              <footer className="contact-footer">
                <span className="mono">
                  © {PERSON.year} {PERSON.fullName}
                </span>
                <button
                  type="button"
                  className="mono contact-top-btn"
                  data-cursor="Top"
                  onClick={() => director.scrollToScene('hero')}
                >
                  Back to top ↑
                </button>
              </footer>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
