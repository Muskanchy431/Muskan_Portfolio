import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { WORK, type ProjectItem } from '../data';
import { easeInOutSine, easeOutCubic, sceneBladeVis } from '../engine/director';
import { useDirector } from '../engine/hooks';

interface WorkProps {
  backRoot: HTMLElement | null;
}

function ProjectMock({ type }: { type: ProjectItem['mockType'] }) {
  if (type === 'gauge') {
    return (
      <div className="mock-panel mock-panel--gauge" aria-hidden="true">
        <div className="mock-panel__top mono">FUNNEL RETENTION DIAGNOSTIC</div>
        <div className="mock-gauge">
          <svg viewBox="0 0 180 110" className="mock-gauge__svg">
            <path
              d="M 20 95 A 70 70 0 0 1 160 95"
              fill="none"
              stroke="rgba(255,255,255,0.24)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M 20 95 A 70 70 0 0 1 160 95"
              fill="none"
              stroke="#ffffff"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="220"
              strokeDashoffset="46"
            />
          </svg>
          <div className="mock-gauge__readout">
            <span className="mock-gauge__big">79.6%</span>
            <span className="mono mock-gauge__sub">ACTIVATION RATE</span>
          </div>
        </div>
        <div className="mock-bars">
          <div className="mock-bar-row">
            <span className="mono">DROP-OFF</span>
            <span className="mock-bar-track">
              <span style={{ width: '42%' }} />
            </span>
            <span className="mono">20.4%</span>
          </div>
          <div className="mock-bar-row">
            <span className="mono">LEAKAGE</span>
            <span className="mock-bar-track">
              <span style={{ width: '68%' }} />
            </span>
            <span className="mono">$1.27M</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'heatmap') {
    const levels = [
      0.92, 0.78, 0.64, 0.52, 0.35, 0.28,
      0.86, 0.71, 0.58, 0.44, 0.31, 0.22,
      0.95, 0.81, 0.69, 0.49, 0.38, 0.25,
      0.74, 0.62, 0.48, 0.36, 0.26, 0.18,
    ];
    return (
      <div className="mock-panel mock-panel--heatmap" aria-hidden="true">
        <div className="mock-panel__top mono">DISCOUNT MARGIN MATRIX</div>
        <div className="mock-heatmap-grid">
          {levels.map((lvl, idx) => (
            <span
              key={idx}
              className="mock-heatmap-cell"
              style={{ opacity: lvl }}
            />
          ))}
        </div>
        <div className="mock-heatmap-foot mono">
          <span>0% DISC: 35.5% MARGIN</span>
          <span>20% DISC: 19.4%</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mock-panel mock-panel--chat" aria-hidden="true">
      <div className="mock-panel__top mono">PYODIDE + SQL WORKBENCH</div>
      <div className="mock-chat">
        <div className="mock-bubble mock-bubble--user">
          Audit 138K rows · check ID sum guard &amp; RFM churn
        </div>
        <div className="mock-bubble mock-bubble--ai">
          <span className="mono mock-bubble__tag">VERIFIED · CLIENT-SIDE</span>
          Excluded 3 identifier cols. Top-decile LTV retention +18.2%.
        </div>
        <div className="mock-bubble mock-bubble--meta mono">
          ✓ PYODIDE OK &nbsp;·&nbsp; ✓ PDF READY
        </div>
      </div>
    </div>
  );
}

// Compute scroll mapping q with a dwell plateau on each card
function mapWorkDwell(p: number): number {
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  if (p <= 0.14) return 0;
  if (p <= 0.44) return easeInOutSine(clamp01((p - 0.14) / 0.3));
  if (p <= 0.56) return 1;
  if (p <= 0.86) return 1 + easeInOutSine(clamp01((p - 0.56) / 0.3));
  return 2;
}

export function Work({ backRoot }: WorkProps) {
  const backRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barFillRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useDirector((state) => {
    const s = state.scenes.work;
    if (!s) return;

    const enterEase = easeOutCubic(s.enter);
    const vis = sceneBladeVis(state, 2);

    if (backRef.current) {
      backRef.current.style.opacity = String(vis);
      backRef.current.style.visibility = vis > 0.005 ? 'visible' : 'hidden';
    }
    if (gridRef.current) {
      gridRef.current.style.backgroundPosition = `0px ${(s.p * 360).toFixed(1)}px`;
    }

    if (frontRef.current) {
      frontRef.current.style.opacity = String(vis);
      frontRef.current.style.pointerEvents = vis > 0.1 ? 'auto' : 'none';
    }

    // Entry: deck comes up from below with rotateY -25deg -> 0
    if (deckRef.current) {
      const enterY = (1 - enterEase) * 16;
      const enterRy = (1 - enterEase) * -25;
      const exitY = -s.exit * 8;
      deckRef.current.style.transform = `translate3d(0, ${(enterY + exitY).toFixed(2)}vh, 0) rotateY(${enterRy.toFixed(2)}deg)`;
    }

    const q = mapWorkDwell(s.p);
    const activeCard = Math.min(WORK.projects.length - 1, Math.round(q));
    if (counterRef.current) {
      counterRef.current.textContent = `${String(activeCard + 1).padStart(2, '0')} / 0${WORK.projects.length}`;
    }
    if (barFillRef.current) {
      const frac = 0.06 + 0.94 * (q / (WORK.projects.length - 1));
      barFillRef.current.style.transform = `scaleX(${frac.toFixed(4)})`;
    }

    for (let i = 0; i < WORK.projects.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const d = q - i;
      if (d <= 0) {
        // Active or upcoming card (d <= 0)
        const z = d * 300;
        const y = -d * 3.2; // upcoming cards peek slightly below in stack
        const op = Math.max(0, Math.min(1, 1 + d * 0.36));
        el.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px) rotateX(0deg)`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(10 - i);
        el.style.pointerEvents = Math.abs(d) < 0.35 && vis > 0.1 ? 'auto' : 'none';
      } else {
        // Leaving card (d > 0)
        const z = d * 900;
        const y = -12 * d;
        const rx = 28 * d;
        const op = Math.max(0, 1 - 1.8 * d);
        el.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg)`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(20 - i);
        el.style.pointerEvents = 'none';
      }
    }
  });

  return (
    <>
      {backRoot &&
        createPortal(
          <div ref={backRef} className="work-back" aria-hidden="true">
            <div ref={gridRef} className="work-back__grid" />
          </div>,
          backRoot
        )}

      <section id="work" className="scene scene--work">
        <div className="scene__sticky">
          <div className="scene__inner">
            <div ref={frontRef} className="work-front">
              <h2 className="sr-only">Work — AI &amp; Product Builds and Analytics Case Studies</h2>
              <div id="work-builds" className="sr-only" />
              <div id="work-cases" className="sr-only" />
              <div className="work-header">
                <div className="section-label">
                  <span className="section-label__num">(02)</span>
                  <span> — {WORK.label}</span>
                </div>
                <div className="work-progress">
                  <span ref={counterRef} className="work-counter">
                    01 / 03
                  </span>
                  <span className="work-bar">
                    <span ref={barFillRef} className="work-bar__fill" />
                  </span>
                </div>
              </div>

              <div ref={deckRef} className="work-deck">
                {WORK.projects.map((proj, i) => (
                  <article
                    key={proj.num}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    className="work-card"
                  >
                    <div className="work-card__left">
                      <div className="mono work-card__cat">
                        <span className="is-red">{proj.num}</span> — {proj.category}
                      </div>
                      <h3 className="work-card__title">{proj.title}</h3>
                      <p className="work-card__desc">{proj.description}</p>
                      <div className="work-card__chips">
                        {proj.chips.map((chip) => (
                          <span key={chip} className="mono work-chip">
                            {chip}
                          </span>
                        ))}
                      </div>
                      <a
                        href={proj.url}
                        target="_blank"
                        rel="noreferrer"
                        className="work-card__link"
                        data-cursor="Open"
                      >
                        {proj.linkLabel}
                      </a>
                    </div>
                    <div className="work-card__right">
                      <ProjectMock type={proj.mockType} />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
