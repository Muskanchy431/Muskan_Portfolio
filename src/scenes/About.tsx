import { useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ABOUT } from '../data';
import { easeOutCubic, sceneBladeVis } from '../engine/director';
import { useDirector } from '../engine/hooks';
import { Odometer, type OdometerHandle } from '../components/Odometer';
import { TiltCard } from '../components/TiltCard';

interface AboutProps {
  backRoot: HTMLElement | null;
}

export function About({ backRoot }: AboutProps) {
  const backRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const odoRefs = useRef<(OdometerHandle | null)[]>([]);

  const words = useMemo(() => {
    const out: { word: string; accent: boolean }[] = [];
    for (const seg of ABOUT.manifesto) {
      const parts = seg.text.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) continue;
        out.push({ word: part, accent: Boolean(seg.accent) });
      }
    }
    return out;
  }, []);

  useDirector((state) => {
    const s = state.scenes.about;
    if (!s) return;

    const enterEase = easeOutCubic(s.enter);
    const vis = sceneBladeVis(state, 1);

    if (backRef.current) {
      backRef.current.style.opacity = String(vis);
      backRef.current.style.transform = `translate3d(${((1 - enterEase) * -40).toFixed(1)}px, 0, 0)`;
      backRef.current.style.visibility = vis > 0.005 ? 'visible' : 'hidden';
    }

    if (colRef.current) {
      const ty = (1 - enterEase) * 42 - s.exit * 40;
      colRef.current.style.opacity = String(vis);
      colRef.current.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
      colRef.current.style.pointerEvents = vis > 0.1 ? 'auto' : 'none';
    }

    // Crisp word reveal tied to enter progress so text is immediately legible on arrival (no blur lag)
    const n = words.length;
    const progress = Math.max(0, Math.min(1, s.enter * 1.15 + s.p * 2.5));
    for (let i = 0; i < n; i++) {
      const el = wordRefs.current[i];
      if (!el) continue;
      const start = (i / n) * 0.45;
      const span = 0.25;
      const wp = Math.max(0, Math.min(1, (progress - start) / span));
      const op = 0.25 + 0.75 * wp;
      const wy = (1 - wp) * 0.16;
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${wy.toFixed(3)}em, 0)`;
      el.style.filter = 'none';
    }

    // Odometers driven by scroll, landing squarely on final values by p >= 0.25
    const odoP = easeOutCubic(Math.max(0, Math.min(1, s.enter * 0.55 + s.p * 2.2)));
    for (let i = 0; i < ABOUT.stats.length; i++) {
      odoRefs.current[i]?.setProgress(odoP);
    }
  });

  return (
    <>
      {backRoot &&
        createPortal(<div ref={backRef} className="about-back" aria-hidden="true" />, backRoot)}

      <section id="about" className="scene scene--about">
        <div className="scene__sticky">
          <div className="scene__inner">
            <div ref={colRef} className="about-col">
              <div className="about-text-panel">
                <h2 className="sr-only">About Muskan Chaudhary — Data &amp; Business Analyst</h2>
                <div className="section-label">
                  <span className="section-label__num">(01)</span>
                  <span> — {ABOUT.label}</span>
                </div>

                <p className="about-manifesto">
                  {words.map((w, i) => (
                    <span key={i}>
                      <span
                        ref={(el) => {
                          wordRefs.current[i] = el;
                        }}
                        className={`about-word ${w.accent ? 'is-red' : ''}`}
                      >
                        {w.word}
                      </span>{' '}
                    </span>
                  ))}
                </p>

                <div className="about-copy">
                  {ABOUT.paragraphs.map((para, idx) => (
                    <p key={idx} className="about-copy__p">
                      {para}
                    </p>
                  ))}
                </div>
              </div>

              <div className="about-stats">
                {ABOUT.stats.map((st, idx) => {
                  const numVal = parseFloat(st.value);
                  const dec = st.value.includes('.') ? st.value.split('.')[1].length : 0;
                  return (
                    <TiltCard key={st.label} className="about-stat-card">
                      <div className="about-stat-card__val">
                        <Odometer
                          ref={(el) => {
                            odoRefs.current[idx] = el;
                          }}
                          from={0}
                          to={numVal}
                          decimals={dec}
                          prefix={st.prefix}
                          suffix={st.suffix}
                        />
                      </div>
                      <div className="mono about-stat-card__label">{st.label}</div>
                    </TiltCard>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
