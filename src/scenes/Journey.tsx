import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { JOURNEY } from '../data';
import { easeOutCubic, sceneBladeVis } from '../engine/director';
import { useDirector } from '../engine/hooks';
import { Odometer, type OdometerHandle } from '../components/Odometer';

interface JourneyProps {
  backRoot: HTMLElement | null;
}

export function Journey({ backRoot }: JourneyProps) {
  const backRef = useRef<HTMLDivElement>(null);
  const odoRef = useRef<OdometerHandle>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const wasHiddenRef = useRef(true);

  useDirector((state) => {
    const s = state.scenes.journey;
    if (!s) return;

    const vis = sceneBladeVis(state, 3);
    const hidden = vis <= 0.005;
    if (hidden && wasHiddenRef.current) return;
    wasHiddenRef.current = hidden;

    const enterEase = easeOutCubic(s.enter);

    if (backRef.current) {
      backRef.current.style.opacity = String(vis);
      backRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      backRef.current.style.transform = `translate3d(0, ${((1 - enterEase) * 30).toFixed(1)}px, 0)`;
    }

    if (frontRef.current) {
      frontRef.current.style.opacity = String(vis);
      frontRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      frontRef.current.style.transform = `translate3d(0, ${((1 - enterEase) * 32 - s.exit * 36).toFixed(1)}px, 0)`;
      frontRef.current.style.pointerEvents = vis > 0.1 ? 'auto' : 'none';
    }
    if (hidden) return;

    // Colossal outlined year rolls from startYear (2023) to graduation year (2026)
    odoRef.current?.setProgress(easeOutCubic(Math.min(1, s.p / 0.85)));

    // SVG red line draws from bottom up (pathLength=1)
    const lineP = Math.max(0, Math.min(1, s.p * 1.15));
    if (lineRef.current) {
      lineRef.current.style.strokeDashoffset = String((1 - lineP).toFixed(4));
    }

    // Three items, newest at top (idx 0), reveal swiftly from bottom up without clipping
    const count = JOURNEY.items.length;
    for (let i = 0; i < count; i++) {
      const orderFromBottom = count - 1 - i; // 0 for bottom item, 2 for top item
      const start = orderFromBottom * 0.14;
      const itemP = easeOutCubic(
        Math.max(0, Math.min(1, (s.enter * 0.45 + s.p * 0.95 - start + 0.12) / 0.36))
      );
      const itemEl = itemRefs.current[i];
      const nodeEl = nodeRefs.current[i];
      if (itemEl) {
        const ry = (1 - itemP) * -45;
        itemEl.style.opacity = itemP.toFixed(3);
        itemEl.style.transform = `perspective(900px) rotateY(${ry.toFixed(2)}deg) translate3d(0, ${((1 - itemP) * 14).toFixed(1)}px, 0)`;
      }
      if (nodeEl) {
        const nodeThreshold = orderFromBottom / Math.max(1, count - 1);
        const active = lineP >= nodeThreshold * 0.85;
        nodeEl.classList.toggle('is-active', active);
      }
    }
  });

  return (
    <>
      {backRoot &&
        createPortal(
          <div ref={backRef} className="journey-back" aria-hidden="true">
            <Odometer
              ref={odoRef}
              from={JOURNEY.startYear}
              to={JOURNEY.endYear}
              outline
              className="journey-back__year"
            />
          </div>,
          backRoot
        )}

      <section id="journey" className="scene scene--journey">
        <div className="scene__sticky">
          <div className="scene__inner">
            <div ref={frontRef} className="journey-front">
              <div className="section-label">
                <span className="section-label__num">(03)</span>
                <span> — {JOURNEY.label}</span>
              </div>

              <h2 className="journey-title" aria-label="Learning out loud.">
                {JOURNEY.titleLines.map((line, idx) => (
                  <span key={line} className={idx === 1 ? 'is-red' : ''}>
                    {line}
                    {idx === 0 && <span className="sr-only"> </span>}
                  </span>
                ))}
              </h2>

              <div className="journey-timeline">
                <svg className="journey-timeline__svg" viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true">
                  <line x1="8" y1="100" x2="8" y2="0" className="journey-timeline__track" />
                  <line
                    ref={lineRef}
                    x1="8"
                    y1="100"
                    x2="8"
                    y2="0"
                    pathLength={1}
                    className="journey-timeline__fill"
                  />
                </svg>

                <div className="journey-items">
                  {JOURNEY.items.map((item, idx) => (
                    <div
                      key={item.year + item.title}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      className="journey-item"
                    >
                      <span
                        ref={(el) => {
                          nodeRefs.current[idx] = el;
                        }}
                        className="journey-node"
                        aria-hidden="true"
                      />
                      <div className="mono journey-item__year">{item.year}</div>
                      <h3 className="journey-item__title">{item.title}</h3>
                      <div className="journey-item__org">{item.org}</div>
                      <div className="mono journey-item__detail">{item.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
