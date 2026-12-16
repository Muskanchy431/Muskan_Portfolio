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
  const manifestoRef = useRef<HTMLParagraphElement>(null);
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

  const wasHiddenRef = useRef<boolean | null>(null);
  const revealedRef = useRef(false);
  const warmedRef = useRef(false);
  const lastVisRef = useRef('');
  const lastPeRef = useRef('');
  const lastOpRef = useRef('');
  const lastBackTxRef = useRef('');
  const lastColTyRef = useRef('');

  useDirector((state) => {
    const s = state.scenes.about;
    if (!s) return;

    const vis = sceneBladeVis(state, 1);
    // Warm About compositor layers silently at opacity 0 before blade transition arrives
    if (!warmedRef.current && s.enter > 0.01) {
      warmedRef.current = true;
      if (backRef.current) {
        backRef.current.style.opacity = '0';
        backRef.current.style.visibility = 'visible';
      }
      if (colRef.current) {
        colRef.current.style.opacity = '0';
        colRef.current.style.visibility = 'visible';
      }
      lastOpRef.current = '0';
      lastVisRef.current = 'visible';
    }

    const hidden = vis <= 0.005;
    if (hidden && wasHiddenRef.current === true) return;
    wasHiddenRef.current = hidden;

    const enterEase = easeOutCubic(s.enter);
    const keepWarmed = s.enter > 0.01 && s.exit < 0.99;
    const nextVis = !hidden || keepWarmed ? 'visible' : 'hidden';
    const nextPe = vis > 0.1 ? 'auto' : 'none';
    const nextOp = vis.toFixed(3);
    const nextBackTx = ((1 - enterEase) * -40).toFixed(1);
    const nextColTy = ((1 - enterEase) * 42 - s.exit * 40).toFixed(2);
    const opChanged = nextOp !== lastOpRef.current;

    if (backRef.current) {
      if (opChanged) backRef.current.style.opacity = nextOp;
      if (nextBackTx !== lastBackTxRef.current) {
        backRef.current.style.transform = `translate3d(${nextBackTx}px, 0, 0)`;
        lastBackTxRef.current = nextBackTx;
      }
      if (nextVis !== lastVisRef.current) backRef.current.style.visibility = nextVis;
    }

    if (colRef.current) {
      if (opChanged) colRef.current.style.opacity = nextOp;
      if (nextVis !== lastVisRef.current) colRef.current.style.visibility = nextVis;
      if (nextColTy !== lastColTyRef.current) {
        colRef.current.style.transform = `translate3d(0, ${nextColTy}px, 0)`;
        lastColTyRef.current = nextColTy;
      }
      if (nextPe !== lastPeRef.current) colRef.current.style.pointerEvents = nextPe;
    }
    lastOpRef.current = nextOp;
    lastVisRef.current = nextVis;
    lastPeRef.current = nextPe;

    if (hidden) return;

    // Single CSS trigger once About enters so 21 spans never churn main-thread layout/layerize during scroll
    if (!revealedRef.current && s.enter > 0.06) {
      revealedRef.current = true;
      manifestoRef.current?.classList.add('is-revealed');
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

                <p ref={manifestoRef} className="about-manifesto">
                  {words.map((w, i) => (
                    <span key={i} className={`about-word ${w.accent ? 'is-red' : ''}`}>
                      {w.word}{' '}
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
