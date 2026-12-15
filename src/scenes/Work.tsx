import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { WORK, type BuildItem, type CaseStudyItem, type ProjectItem } from '../data';
import { director, easeInOutSine, easeOutCubic, sceneBladeVis } from '../engine/director';
import { useDirector } from '../engine/hooks';

interface WorkProps {
  backRoot: HTMLElement | null;
}

function ProjectMock({ type }: { type: ProjectItem['mockType'] | 'prodigy' }) {
  if (type === 'gauge') {
    return (
      <div className="mock-panel mock-panel--gauge" aria-hidden="true">
        <div className="mock-panel__top mono">ILLUSTRATIVE · SAAS FUNNEL AUDIT</div>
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
            <span className="mock-gauge__big">$14.27M</span>
            <span className="mono mock-gauge__sub">NET SAAS REVENUE</span>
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
        <div className="mock-panel__top mono">ILLUSTRATIVE · DISCOUNT MARGIN MATRIX</div>
        <div className="mock-heatmap-grid">
          {levels.map((lvl, idx) => (
            <span key={idx} className="mock-heatmap-cell" style={{ opacity: lvl }} />
          ))}
        </div>
        <div className="mock-heatmap-foot mono">
          <span>0% DISC: 35.5% MARGIN</span>
          <span>20% DISC: 19.4%</span>
        </div>
      </div>
    );
  }

  if (type === 'velora') {
    return (
      <div className="mock-panel mock-panel--chat" aria-hidden="true">
        <div className="mock-panel__top mono">ILLUSTRATIVE · VELORA HUB WORKFLOWS</div>
        <div className="mock-chat">
          <div className="mock-bubble mock-bubble--user">
            Overview · Customers · Segments · Investigator · Actions
          </div>
          <div className="mock-bubble mock-bubble--ai">
            <span className="mono mock-bubble__tag">CSV / XLSX · UP TO 100K ROWS</span>
            Telco Churn (7,043) · Online Retail II (1.06M) · Bank Mktg (41,188)
          </div>
          <div className="mock-bubble mock-bubble--meta mono">
            PREDICTIONS · ALERTS · JOURNEYS
          </div>
        </div>
      </div>
    );
  }

  if (type === 'clickfix') {
    return (
      <div className="mock-panel mock-panel--chat" aria-hidden="true">
        <div className="mock-panel__top mono">ILLUSTRATIVE · CAPSTONE WORKFLOW</div>
        <div className="mock-chat">
          <div className="mock-bubble mock-bubble--user">
            Delhi · Mumbai · Bangalore · Hyderabad
          </div>
          <div className="mock-bubble mock-bubble--ai">
            <span className="mono mock-bubble__tag">MENTOR APPROVED · 6-STEP FLOW</span>
            8 service categories, verified-only toggle, duration &amp; ₹ plans.
          </div>
          <div className="mock-bubble mock-bubble--meta mono">
            SEARCH -&gt; CHOOSE PRO -&gt; BOOK &amp; CONFIRM
          </div>
        </div>
      </div>
    );
  }

  if (type === 'sqlweaver') {
    return (
      <div className="mock-panel mock-panel--chat" aria-hidden="true">
        <div className="mock-panel__top mono">NL-TO-SQL · VERIFICATION FIRST</div>
        <div className="mock-chat">
          <div className="mock-bubble mock-bubble--user">
            Plain-English question on any uploaded dataset
          </div>
          <div className="mock-bubble mock-bubble--ai">
            <span className="mono mock-bubble__tag">SQL + RESULTS + LOGIC</span>
            Returns query, output rows, and explicit reasoning steps.
          </div>
          <div className="mock-bubble mock-bubble--meta mono">
            LIVE LINK COMING SOON
          </div>
        </div>
      </div>
    );
  }

  if (type === 'prodigy') {
    return (
      <div className="mock-panel mock-panel--chat" aria-hidden="true">
        <div className="mock-panel__top mono">ILLUSTRATIVE · PRODIGY INTERNSHIP TASKS</div>
        <div className="mock-chat">
          <div className="mock-bubble mock-bubble--user">
            4 GitHub Task Repos · July–August 2025
          </div>
          <div className="mock-bubble mock-bubble--ai">
            <span className="mono mock-bubble__tag">VERIFIED FINDINGS · LEAKAGE AUDITS</span>
            Bank (41K · 11.27% conv) · Tweets (75K) · Traffic (2,976) · Pop. (217)
          </div>
          <div className="mock-bubble mock-bubble--meta mono">
            ★ LETTER OF RECOMMENDATION · MANAGER
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mock-panel mock-panel--chat" aria-hidden="true">
      <div className="mock-panel__top mono">ILLUSTRATIVE · PYODIDE + SQL WORKBENCH</div>
      <div className="mock-chat">
        <div className="mock-bubble mock-bubble--user">
          Client-side CSV/XLSX upload · RFM cohorts &amp; forecasts
        </div>
        <div className="mock-bubble mock-bubble--ai">
          <span className="mono mock-bubble__tag">VERIFIED · PYTHON ORACLE CHECKS</span>
          ID guard, small-sample &amp; confounding checks on 20K–138K rows.
        </div>
        <div className="mock-bubble mock-bubble--meta mono">
          ✓ PYODIDE OK &nbsp;·&nbsp; ✓ SQL OK &nbsp;·&nbsp; ✓ PDF REPORT
        </div>
      </div>
    </div>
  );
}

type DeckEntry =
  | { kind: 'build'; item: BuildItem; subIdx: number }
  | { kind: 'case'; item: CaseStudyItem; subIdx: number };

const ALL_DECK: DeckEntry[] = [
  ...WORK.builds.map((item, subIdx) => ({ kind: 'build' as const, item, subIdx })),
  ...WORK.caseStudies.map((item, subIdx) => ({ kind: 'case' as const, item, subIdx })),
];

function plateauFraction(cardIndex: number, totalCards: number): number {
  if (totalCards <= 1) return 0;
  const step = 1 / totalCards;
  return Math.min(0.98, cardIndex * step + step * 0.42);
}

function mapWorkDwell(p: number, totalCards: number): number {
  if (totalCards <= 1) return 0;
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const seg = 1 / totalCards;
  const idx = Math.min(totalCards - 1, Math.floor(p / seg));
  if (idx >= totalCards - 1) return totalCards - 1;
  const local = (p - idx * seg) / seg;
  if (local <= 0.56) return idx;
  return idx + easeInOutSine(clamp01((local - 0.56) / 0.44));
}

export function Work({ backRoot }: WorkProps) {
  const backRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barFillRef = useRef<HTMLSpanElement>(null);
  const subTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const wasHiddenRef = useRef(true);

  const buildsCount = WORK.builds.length;
  const casesCount = WORK.caseStudies.length;
  const totalCards = ALL_DECK.length;

  useDirector((state) => {
    const s = state.scenes.work;
    if (!s) return;

    const vis = sceneBladeVis(state, 2);
    const hidden = vis <= 0.005;
    if (hidden && wasHiddenRef.current) return;
    wasHiddenRef.current = hidden;

    const enterEase = easeOutCubic(s.enter);

    if (backRef.current) {
      backRef.current.style.opacity = String(vis);
      backRef.current.style.visibility = hidden ? 'hidden' : 'visible';
    }
    if (frontRef.current) {
      frontRef.current.style.opacity = String(vis);
      frontRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      frontRef.current.style.pointerEvents = vis > 0.1 ? 'auto' : 'none';
    }
    if (hidden) return;

    if (gridRef.current) {
      gridRef.current.style.backgroundPosition = `0px ${(s.p * 420).toFixed(1)}px`;
    }

    if (deckRef.current) {
      const enterY = (1 - enterEase) * 14;
      const enterRy = (1 - enterEase) * -25;
      const exitY = -s.exit * 8;
      deckRef.current.style.transform = `translate3d(0, ${(enterY + exitY).toFixed(2)}vh, 0) rotateY(${enterRy.toFixed(2)}deg)`;
    }

    const q = mapWorkDwell(s.p, totalCards);
    const activeCard = Math.min(totalCards - 1, Math.round(q));
    const entry = ALL_DECK[activeCard];
    const inCases = entry.kind === 'case';
    const subTotal = inCases ? casesCount : buildsCount;

    if (counterRef.current) {
      counterRef.current.textContent = `${String(entry.subIdx + 1).padStart(2, '0')} / ${String(subTotal).padStart(2, '0')}`;
    }
    if (barFillRef.current) {
      const frac = 0.06 + 0.94 * (q / Math.max(1, totalCards - 1));
      barFillRef.current.style.transform = `scaleX(${frac.toFixed(4)})`;
    }

    subTabRefs.current[0]?.classList.toggle('is-active', !inCases);
    subTabRefs.current[1]?.classList.toggle('is-active', inCases);

    if (leadRef.current) {
      const targetLead = inCases ? WORK.subSections[1].lead : WORK.subSections[0].lead;
      if (leadRef.current.textContent !== targetLead) {
        leadRef.current.textContent = targetLead;
      }
    }

    for (let i = 0; i < totalCards; i++) {
      const pill = pillRefs.current[i];
      if (pill) {
        pill.classList.toggle('is-active', i === activeCard);
      }
      const el = cardRefs.current[i];
      if (!el) continue;
      const d = q - i;
      if (d <= 0) {
        const z = d * 240;
        const y = -d * 2.2;
        const op = Math.max(0, Math.min(1, 1 + d * 0.45));
        el.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px) rotateX(0deg)`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(30 - i);
        el.style.pointerEvents = Math.abs(d) < 0.35 && vis > 0.1 ? 'auto' : 'none';
      } else {
        const z = d * 900;
        const y = -12 * d;
        const rx = 28 * d;
        const op = Math.max(0, 1 - 1.8 * d);
        el.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg)`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(40 - i);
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

              <div className="work-header">
                <div className="work-header__left">
                  <div className="section-label">
                    <span className="section-label__num">(02)</span>
                    <span> — {WORK.label}</span>
                  </div>
                  <div className="work-subtabs" role="group" aria-label="Work sections">
                    <button
                      ref={(el) => {
                        subTabRefs.current[0] = el;
                      }}
                      type="button"
                      className="work-subtab mono is-active"
                      data-cursor="Go"
                      onClick={() =>
                        director.scrollToFraction('work', plateauFraction(0, totalCards))
                      }
                    >
                      02.1 · AI &amp; Product Builds ({buildsCount})
                    </button>
                    <button
                      ref={(el) => {
                        subTabRefs.current[1] = el;
                      }}
                      type="button"
                      className="work-subtab mono"
                      data-cursor="Go"
                      onClick={() =>
                        director.scrollToFraction('work', plateauFraction(buildsCount, totalCards))
                      }
                    >
                      02.2 · Analytics Case Studies ({casesCount})
                    </button>
                  </div>
                </div>

                <div className="work-progress">
                  <span ref={counterRef} className="work-counter">
                    01 / 0{buildsCount}
                  </span>
                  <span className="work-bar">
                    <span ref={barFillRef} className="work-bar__fill" />
                  </span>
                </div>
              </div>

              <div className="work-subbar">
                <p ref={leadRef} className="work-lead">
                  {WORK.subSections[0].lead}
                </p>
                <div className="work-pills" aria-label="Jump to project card">
                  {ALL_DECK.map((entry, idx) => (
                    <button
                      key={`${entry.kind}-${entry.item.num}`}
                      ref={(el) => {
                        pillRefs.current[idx] = el;
                      }}
                      type="button"
                      className={`work-pill mono ${idx === 0 ? 'is-active' : ''}`}
                      onClick={() =>
                        director.scrollToFraction('work', plateauFraction(idx, totalCards))
                      }
                    >
                      {entry.kind === 'build' ? `B${entry.item.num}` : `C${entry.item.num}`}
                    </button>
                  ))}
                </div>
              </div>

              <div ref={deckRef} className="work-deck">
                {ALL_DECK.map((entry, idx) => {
                  if (entry.kind === 'build') {
                    const proj = entry.item;
                    const isDashed = !proj.url;
                    return (
                      <article
                        key={`build-${proj.num}`}
                        id={idx === 0 ? 'work-builds' : undefined}
                        ref={(el) => {
                          cardRefs.current[idx] = el;
                        }}
                        className={`work-card ${isDashed ? 'work-card--dashed' : ''}`}
                      >
                        <div className="work-card__left">
                          <div>
                            <div className="work-card__topmeta">
                              <span className="mono work-card__cat">
                                <span className="is-red">{proj.num}</span> — {proj.category}
                              </span>
                              {proj.badge && (
                                <span className="mono work-card__badge">{proj.badge}</span>
                              )}
                            </div>
                            <h3 className="work-card__title">{proj.title}</h3>
                            <p className="work-card__desc">{proj.description}</p>
                          </div>

                          <div>
                            <div className="work-card__chips">
                              {proj.chips.map((chip) => (
                                <span key={chip} className="mono work-chip">
                                  {chip}
                                </span>
                              ))}
                            </div>
                            {proj.url ? (
                              <a
                                href={proj.url}
                                target="_blank"
                                rel="noreferrer"
                                className="work-card__link"
                                data-cursor="Open"
                              >
                                {proj.linkLabel}
                              </a>
                            ) : (
                              <span className="mono work-card__coming">
                                {proj.comingSoonLabel || 'Live link coming soon'}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="work-card__right">
                          <ProjectMock type={proj.mockType} />
                        </div>
                      </article>
                    );
                  }

                  const cs = entry.item;
                  return (
                    <article
                      key={`case-${cs.num}`}
                      id={entry.subIdx === 0 ? 'work-cases' : undefined}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      className="work-card"
                    >
                      <div className="work-card__left">
                        <div>
                          <div className="work-card__topmeta">
                            <span className="mono work-card__cat">
                              <span className="is-red">{cs.num}</span> — {cs.category}
                            </span>
                          </div>
                          <h3 className="work-card__title">{cs.title}</h3>
                          <div className="work-case-grid">
                            <p className="work-case-row">
                              <strong className="mono is-red">Question:</strong> {cs.question}
                            </p>
                            <p className="work-case-row">
                              <strong className="mono">Found:</strong> {cs.found}
                            </p>
                            <p className="work-case-row">
                              <strong className="mono">Root cause:</strong> {cs.rootCause}
                            </p>
                            <p className="work-case-row">
                              <strong className="mono">Action:</strong> {cs.recommendation}
                            </p>
                          </div>
                        </div>

                        <div>
                          <div className="work-card__chips">
                            {cs.chips.map((chip) => (
                              <span key={chip} className="mono work-chip">
                                {chip}
                              </span>
                            ))}
                          </div>
                          {cs.extraLinks && cs.extraLinks.length > 0 ? (
                            <div className="work-extra-links">
                              {cs.extraLinks.map((lnk) => (
                                <a
                                  key={lnk.label}
                                  href={lnk.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="work-card__link work-card__link--sm"
                                  data-cursor="Open"
                                >
                                  {lnk.label}
                                </a>
                              ))}
                            </div>
                          ) : (
                            <a
                              href={cs.url}
                              target="_blank"
                              rel="noreferrer"
                              className="work-card__link"
                              data-cursor="Open"
                            >
                              {cs.linkLabel}
                            </a>
                          )}
                        </div>
                      </div>

                      <div className={`work-card__right ${cs.image ? 'is-shot' : ''}`}>
                        {cs.image ? (
                          <figure className="work-shot">
                            <img
                              src={cs.image}
                              alt={cs.imageAlt || cs.title}
                              loading="lazy"
                              className="work-shot__img"
                            />
                            <figcaption className="mono work-shot__cap">
                              Power BI Dashboard · Repo Export
                            </figcaption>
                          </figure>
                        ) : (
                          <ProjectMock type={cs.mockType} />
                        )}
                      </div>
                    </article>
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
