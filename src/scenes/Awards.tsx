import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AWARDS, type CertItem } from '../data';
import { clamp01, director, easeInOutSine, easeOutCubic, sceneBladeVis } from '../engine/director';
import { CehCredentialModal } from '../components/CehCredentialModal';

type BadgeCredential = CertItem & { pdfUrl: string; badgeUrl: string };

function isBadgeCredential(cert: CertItem): cert is BadgeCredential {
  return Boolean(cert.pdfUrl && cert.badgeUrl);
}

// Dwell-stepped index so each certification rests face-forward when scrolling
function mapCylinderDwell(p: number, n: number): number {
  if (n <= 1) return 0;
  const seg = 1 / n;
  const idx = Math.min(n - 1, Math.floor(p / seg));
  if (idx >= n - 1) return n - 1;
  const local = (p - idx * seg) / seg;
  if (local <= 0.65) return idx;
  return idx + easeInOutSine(clamp01((local - 0.65) / 0.35));
}

export function Awards() {
  const frontRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const certCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cylRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cehTriggerRef = useRef<HTMLButtonElement>(null);
  const manualOffsetRef = useRef<number | null>(null);
  const [isCehModalOpen, setIsCehModalOpen] = useState(false);
  const cehCredential = AWARDS.certifications.find(isBadgeCredential);
  const closeCehModal = useCallback(() => setIsCehModalOpen(false), []);

  const N = AWARDS.certifications.length;
  const stepDeg = 360 / N;

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastP = -1;
    let restTimer = 0;
    let autoStep = 0;
    let lastTime = performance.now();
    let wasHidden = true;

    const tick = () => {
      const state = director.state;
      const s = state.scenes.awards;
      if (!s) return;

      const vis = sceneBladeVis(state, 5);
      const hidden = vis <= 0.005;
      if (hidden && wasHidden) return;
      wasHidden = hidden;

      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const enterEase = easeOutCubic(s.enter);

      if (frontRef.current) {
        frontRef.current.style.opacity = String(vis);
        frontRef.current.style.visibility = hidden ? 'hidden' : 'visible';
        frontRef.current.style.transform = reduceMotion
          ? 'none'
          : `translate3d(0, ${((1 - enterEase) * 28 - s.exit * 34).toFixed(1)}px, 0)`;
        frontRef.current.style.pointerEvents = vis > 0.1 ? 'auto' : 'none';
      }
      if (hidden) return;

      // 4 flip-in counter cards (static & flat under reduced motion)
      for (let i = 0; i < AWARDS.counters.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        if (reduceMotion) {
          el.style.transform = 'none';
          el.style.opacity = '1';
          continue;
        }
        const start = i * 0.08;
        const flipP = easeOutCubic(
          Math.max(0, Math.min(1, (s.enter * 0.85 + s.p * 0.7 - start) / 0.5))
        );
        const rx = (1 - flipP) * -100;
        el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg)`;
        el.style.opacity = flipP.toFixed(3);
      }

      if (reduceMotion) {
        if (cylRef.current) {
          cylRef.current.style.transform = 'none';
        }
        return;
      }

      // Reset idle dwell cycle when user actively scrolls
      if (Math.abs(s.p - lastP) > 0.002) {
        lastP = s.p;
        restTimer = 0;
        autoStep = 0;
        manualOffsetRef.current = null;
      } else if (vis > 0.5) {
        // Hold each card cleanly at rest for 1.6s (>= 1.2s) before smoothly stepping 0.45s
        restTimer += dt;
        const cycleDur = 2.05;
        const holdDur = 1.6;
        const cycleIdx = Math.floor(restTimer / cycleDur);
        const inCycle = restTimer - cycleIdx * cycleDur;
        const stepFrac = inCycle <= holdDur ? 0 : easeInOutSine((inCycle - holdDur) / (cycleDur - holdDur));
        autoStep = cycleIdx + stepFrac;
      }

      const scrollStep = mapCylinderDwell(s.p, N);
      const displayIdx =
        manualOffsetRef.current !== null ? manualOffsetRef.current : (scrollStep + autoStep) % N;
      const rotY = -displayIdx * stepDeg;

      if (cylRef.current) {
        cylRef.current.style.transform = `translateZ(-360px) rotateX(-14deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      const activeDot = Math.round(displayIdx) % N;
      for (let i = 0; i < N; i++) {
        const isActive = i === activeDot;
        dotRefs.current[i]?.classList.toggle('is-active', isActive);
        certCardRefs.current[i]?.classList.toggle('is-active', isActive);
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [N, stepDeg]);

  return (
    <section id="awards" className="scene scene--awards">
      <div className="scene__sticky">
        <div className="scene__inner">
          <div ref={frontRef} className="awards-front">
            <h2 className="sr-only">Proof Metrics &amp; Certifications</h2>
            <div className="section-label">
              <span className="section-label__num">(05)</span>
              <span> — {AWARDS.label}</span>
            </div>

            <div className="awards-counters">
              {AWARDS.counters.map((c, idx) => (
                <div
                  key={c.label}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`award-card ${idx % 2 === 0 ? 'award-card--red' : 'award-card--ink'}`}
                >
                  <div className="award-card__num">
                    {c.num}
                    {c.suffix && <span className="award-card__suffix">{c.suffix}</span>}
                  </div>
                  <div className="award-card__label">{c.label}</div>
                  <div className="mono award-card__sub">{c.sub}</div>
                </div>
              ))}
            </div>

            <div className="awards-cylinder-stage">
              <div ref={cylRef} className="awards-cylinder">
                {AWARDS.certifications.map((cert, i) => {
                  const isRed = i % 3 === 2;
                  return (
                    <div
                      key={cert.title}
                      ref={(el) => {
                        certCardRefs.current[i] = el;
                      }}
                      className={`cert-card ${i === 0 ? 'is-active' : ''}`}
                      style={{
                        transform: `rotateY(${(stepDeg * i).toFixed(2)}deg) translateZ(360px)`,
                      }}
                    >
                      <div className={`cert-card__face cert-card__face--front ${isRed ? 'is-red' : ''}`}>
                        <div className="cert-card__top">
                          <span className="mono cert-card__issuer">{cert.issuer}</span>
                          <span className="cert-card__seal" aria-hidden="true">
                            ✓
                          </span>
                        </div>
                        <h3 className="cert-card__title">{cert.title}</h3>
                        {cert.tasks && <p className="cert-card__tasks">{cert.tasks}</p>}
                        <div className="cert-card__footer">
                          {cert.badgeUrl && cert.pdfUrl ? (
                            <button
                              ref={cehTriggerRef}
                              type="button"
                              className="cert-card__pdf-link"
                              data-cursor="Open"
                              aria-label={`View certificate and badge for ${cert.title}`}
                              aria-haspopup="dialog"
                              onClick={(event) => {
                                event.stopPropagation();
                                setIsCehModalOpen(true);
                              }}
                            >
                              View Certificate ↗
                            </button>
                          ) : cert.pdfUrl ? (
                            <a
                              href={cert.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="cert-card__pdf-link"
                              data-cursor="Open"
                              aria-label={`${cert.pdfActionLabel ?? 'View Certificate'} for ${cert.title}`}
                              onClick={(event) => event.stopPropagation()}
                            >
                              {cert.pdfActionLabel ?? 'View Certificate ↗'}
                            </a>
                          ) : cert.footer ? (
                            <span className="mono cert-card__year">{cert.footer}</span>
                          ) : null}
                        </div>
                      </div>
                      <div className="cert-card__face cert-card__face--back" aria-hidden="true">
                        <span className="mono cert-card__back-mark">{cert.issuer}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="awards-dots" role="group" aria-label="Select credential card">
              {AWARDS.certifications.map((cert, i) => (
                <button
                  key={cert.title}
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  type="button"
                  className={`awards-dot mono ${i === 0 ? 'is-active' : ''}`}
                  aria-label={`Show credential ${i + 1}: ${cert.title}`}
                  onClick={() => {
                    manualOffsetRef.current = i;
                  }}
                >
                  0{i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
        {isCehModalOpen && cehCredential && (
          <CehCredentialModal
            credential={cehCredential}
            triggerRef={cehTriggerRef}
            onClose={closeCehModal}
          />
        )}
      </div>
    </section>
  );
}
