import { useRef } from 'react';
import { AWARDS } from '../data';
import { easeOutCubic, sceneBladeVis } from '../engine/director';
import { useDirector } from '../engine/hooks';

export function Awards() {
  const frontRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cylRef = useRef<HTMLDivElement>(null);

  const N = AWARDS.certifications.length;
  const stepDeg = 360 / N;

  useDirector((state) => {
    const s = state.scenes.awards;
    if (!s) return;

    const enterEase = easeOutCubic(s.enter);
    const vis = sceneBladeVis(state, 5);

    if (frontRef.current) {
      frontRef.current.style.opacity = String(vis);
      frontRef.current.style.transform = `translate3d(0, ${((1 - enterEase) * 28 - s.exit * 34).toFixed(1)}px, 0)`;
      frontRef.current.style.pointerEvents = vis > 0.1 ? 'auto' : 'none';
    }

    // 4 flip-in counter cards staggered using rotateX -100 -> 0
    for (let i = 0; i < AWARDS.counters.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const start = i * 0.08;
      const flipP = easeOutCubic(Math.max(0, Math.min(1, (s.enter * 0.8 + s.p * 0.6 - start) / 0.55)));
      const rx = (1 - flipP) * -100;
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg)`;
      el.style.opacity = flipP.toFixed(3);
    }

    // Certifications cylinder: translateZ(-360px) rotateX(-14deg) rotateY(-p*(360 - 360/N))
    if (cylRef.current) {
      const rotY = -s.p * (360 - stepDeg);
      cylRef.current.style.transform = `translateZ(-360px) rotateX(-14deg) rotateY(${rotY.toFixed(2)}deg)`;
    }
  });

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
                    <span className="award-card__suffix">{c.suffix}</span>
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
                      className="cert-card"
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
                        <div className="mono cert-card__year">{cert.year}</div>
                      </div>
                      <div className="cert-card__face cert-card__face--back" aria-hidden="true">
                        <span className="mono cert-card__back-mark">VERIFIED CREDENTIAL</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
