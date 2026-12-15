import { Fragment, useEffect, useRef } from 'react';
import { WORK, type CaseStudyItem } from '../data';
import { director } from '../engine/director';

interface WorkProps {
  backRoot?: HTMLElement | null;
}

const CASE_HOOKS: Record<string, string> = {
  'E-Commerce Revenue Decline & Profitability':
    'Audited 7 relational tables and 20K customers to separate buyer drop-off from discount margin erosion.',
  'Product Analytics & SaaS Growth Analysis':
    'Diagnosed lifecycle drop-off, failed payments, and support-driven churn across 100K user records.',
};

const INTERNSHIP_TILES = [
  {
    title: 'Bank-Campaign Conversion',
    dataset: '41K contacts · Decision Tree',
    url: 'https://github.com/Muskanchy431/Predictive-Marketing-Analytics-Customer-Conversion-Intelligence',
  },
  {
    title: 'Twitter Brand Sentiment',
    dataset: '75K tweets · NLP Sentiment',
    url: 'https://github.com/Muskanchy431/Brand-Reputation-Analytics-using-Twitter-Sentiment-Modeling',
  },
  {
    title: 'Urban Traffic Analysis',
    dataset: '2,976 observations · Flow BI',
    url: 'https://github.com/Muskanchy431/Urban-Traffic-Analytics-Operational-Decision-Intelligence',
  },
  {
    title: 'Global Population Trends',
    dataset: '217 countries · Macro BI',
    url: 'https://github.com/Muskanchy431/Global-Demographic-Trend-Analysis-Strategic-Insights-Dashboard',
  },
];

// Bold verified metrics inside case study diagnostic lines cleanly
const METRIC_RE = /(~?\$?\d[\d.,]*[KMkmx%+]*(?:\+)?)/g;

function renderBoldMetrics(text: string) {
  const parts = text.split(METRIC_RE);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <strong key={idx} className="work-metric-num">
        {part}
      </strong>
    ) : (
      <Fragment key={idx}>{part}</Fragment>
    )
  );
}

export function Work(_props: WorkProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('.work-reveal'));
    if (!targets.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      targets.forEach((el) => el.classList.add('is-inview'));
      return;
    }

    const revealVisible = () => {
      const vh = window.innerHeight || 900;
      for (const el of targets) {
        if (el.classList.contains('is-inview')) continue;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.98) {
          el.classList.add('is-inview');
        }
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-inview');
              io?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.05, rootMargin: '0px 0px -24px 0px' }
      );
      targets.forEach((el) => io?.observe(el));
    } else {
      targets.forEach((el) => el.classList.add('is-inview'));
    }

    const unsub = director.subscribe(() => {
      revealVisible();
    });
    revealVisible();

    return () => {
      io?.disconnect();
      unsub();
    };
  }, []);

  const buildsSub = WORK.subSections[0];
  const casesSub = WORK.subSections[1];
  const featuredCases: CaseStudyItem[] = WORK.caseStudies.slice(0, 2);
  const internshipCase = WORK.caseStudies[2];

  return (
    <section ref={sectionRef} id="work" className="scene scene--work">
      <div className="work-container">
        <header className="work-top work-reveal">
          <div className="section-label work-eyebrow">
            <span className="section-label__num">(02)</span>
            <span> — {WORK.label}</span>
          </div>
          <h2 className="work-heading">
            SELECTED <span className="is-red">WORK.</span>
          </h2>
        </header>

        {/* 02A — AI & Product Builds */}
        <div id={buildsSub.id} className="work-subsection">
          <div className="work-subhead work-reveal">
            <h3 className="work-subhead__title">
              <span className="is-red">{buildsSub.num}</span> — {buildsSub.title}
            </h3>
            <p className="work-subhead__lead">{buildsSub.lead}</p>
          </div>

          <div className="work-builds-grid">
            {WORK.builds.map((item) => {
              const isComingSoon = !item.url;
              return (
                <article
                  key={item.title}
                  className={`work-build-card work-reveal ${isComingSoon ? 'work-build-card--dashed' : ''}`}
                >
                  {item.image ? (
                    <div className="work-media">
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        decoding="async"
                        className="work-media__img work-media__img--cover"
                      />
                    </div>
                  ) : (
                    <div className="work-media work-media--placeholder">
                      <span className="work-media__placeholder-label">Preview coming soon</span>
                    </div>
                  )}

                  <div className="work-build-card__body">
                    <div className="work-card-meta">
                      <span className="work-card-meta__cat">
                        {item.num} · {item.category}
                      </span>
                      {item.badge && <span className="work-badge">{item.badge}</span>}
                    </div>

                    <h4 className="work-build-card__title">{item.title}</h4>
                    <p className="work-build-card__desc">{item.description}</p>
                  </div>

                  <div className="work-card-foot">
                    <div className="work-chips-row">
                      {item.chips.map((ch) => (
                        <span key={ch} className="work-chip">
                          {ch}
                        </span>
                      ))}
                    </div>

                    {isComingSoon ? (
                      <span className="work-cta work-cta--soon">
                        {item.comingSoonLabel || 'Live link coming soon'}
                      </span>
                    ) : (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="work-cta"
                        data-cursor="Open"
                      >
                        {item.linkLabel}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* 02B — Analytics Case Studies */}
        <div id={casesSub.id} className="work-subsection work-subsection--spaced">
          <div className="work-subhead work-reveal">
            <h3 className="work-subhead__title">
              <span className="is-red">{casesSub.num}</span> — {casesSub.title}
            </h3>
            <p className="work-subhead__lead">{casesSub.lead}</p>
          </div>

          <div className="work-cases-stack">
            {featuredCases.map((item, idx) => {
              const flip = idx % 2 === 1;
              const hook = CASE_HOOKS[item.title] || '';
              return (
                <article
                  key={item.title}
                  className={`work-case-card work-reveal ${flip ? 'work-case-card--flip' : ''}`}
                >
                  <div className="work-case-card__text">
                    <div className="work-card-meta">
                      <span className="work-card-meta__cat">
                        {item.num} · {item.category}
                      </span>
                    </div>

                    <h4 className="work-case-card__title">{item.title}</h4>
                    {hook && <p className="work-case-card__hook">{hook}</p>}

                    <div className="work-diag-grid">
                      <div className="work-diag-cell">
                        <span className="work-diag-label">THE QUESTION</span>
                        <p className="work-diag-val">{renderBoldMetrics(item.question)}</p>
                      </div>
                      <div className="work-diag-cell">
                        <span className="work-diag-label">WHAT I FOUND</span>
                        <p className="work-diag-val">{renderBoldMetrics(item.found)}</p>
                      </div>
                      <div className="work-diag-cell">
                        <span className="work-diag-label">ROOT CAUSE</span>
                        <p className="work-diag-val">{renderBoldMetrics(item.rootCause)}</p>
                      </div>
                      <div className="work-diag-cell">
                        <span className="work-diag-label">RECOMMENDATION</span>
                        <p className="work-diag-val">{renderBoldMetrics(item.recommendation)}</p>
                      </div>
                    </div>

                    <div className="work-card-foot">
                      <div className="work-chips-row">
                        {item.chips.map((ch) => (
                          <span key={ch} className="work-chip">
                            {ch}
                          </span>
                        ))}
                      </div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="work-cta"
                        data-cursor="Open"
                      >
                        {item.linkLabel}
                      </a>
                    </div>
                  </div>

                  <div className="work-case-card__visual">
                    <div className="work-media work-media--shot">
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        decoding="async"
                        className="work-media__img work-media__img--contain"
                      />
                    </div>
                  </div>
                </article>
              );
            })}

            {internshipCase && (
              <article className="work-intern-card work-reveal">
                <div className="work-intern-card__head">
                  <div>
                    <div className="work-card-meta">
                      <span className="work-card-meta__cat">
                        {internshipCase.num} · {internshipCase.category}
                      </span>
                    </div>
                    <h4 className="work-intern-card__title">Internship case studies</h4>
                    <p className="work-intern-card__lead">
                      Four Python case studies audited for data leakage with business recommendations — awarded Manager Letter of Recommendation.
                    </p>
                  </div>
                  <a
                    href={internshipCase.url}
                    target="_blank"
                    rel="noreferrer"
                    className="work-cta"
                    data-cursor="Open"
                  >
                    View on GitHub ↗
                  </a>
                </div>

                <div className="work-intern-grid">
                  {INTERNSHIP_TILES.map((tile) => (
                    <a
                      key={tile.title}
                      href={tile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="work-intern-tile"
                      data-cursor="Open"
                    >
                      <span className="work-intern-tile__title">{tile.title}</span>
                      <span className="work-intern-tile__meta">{tile.dataset}</span>
                      <span className="work-intern-tile__link">GitHub ↗</span>
                    </a>
                  ))}
                </div>
              </article>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
