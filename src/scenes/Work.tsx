import { Fragment, useEffect, useRef } from 'react';
import { WORK, type CaseStudyItem } from '../data';
import { director } from '../engine/director';

interface WorkProps {
  backRoot?: HTMLElement | null;
}

const CASE_HOOKS: Record<string, string> = {
  'Product Analytics & SaaS Growth Analysis':
    'Audited 100,000 users and $14.27M net revenue across product events, transactions, and support tickets.',
  'E-Commerce Revenue Decline & Profitability':
    'Analyzed 7 relational tables (20K customers, 33.6K orders, 120K sessions) behind the 2025 revenue drop.',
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

// Bold verified numbers & percentages inside diagnostic blocks cleanly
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

    let remaining = [...targets];
    const revealVisible = () => {
      if (!remaining.length) return;
      const vh = window.innerHeight || 900;
      const next: HTMLElement[] = [];
      for (const el of remaining) {
        if (el.classList.contains('is-inview')) continue;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.98) {
          el.classList.add('is-inview');
          io?.unobserve(el);
        } else {
          next.push(el);
        }
      }
      remaining = next;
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
          remaining = remaining.filter((el) => !el.classList.contains('is-inview'));
        },
        { threshold: 0.05, rootMargin: '0px 0px -24px 0px' }
      );
      targets.forEach((el) => io?.observe(el));
    } else {
      targets.forEach((el) => el.classList.add('is-inview'));
      remaining = [];
    }

    let lastY = -9999;
    let unsub = () => {};
    unsub = director.subscribe((state) => {
      if (!remaining.length) {
        unsub();
        return;
      }
      if (Math.abs(state.y - lastY) < 120) return;
      lastY = state.y;
      revealVisible();
      if (!remaining.length) unsub();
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

        {/* 02.1 — AI & Product Builds */}
        <div id={buildsSub.id} className="work-subsection">
          <div className="work-subhead work-reveal">
            <h3 className="work-subhead__row">
              <span className="work-subhead__pill mono">{buildsSub.num}</span>
              <span className="work-subhead__title">{buildsSub.title}</span>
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
                      <span className="work-media__placeholder-label mono">SQL Weaver · NL-to-SQL</span>
                    </div>
                  )}

                  <div className="work-build-card__body">
                    <div className="work-card-meta">
                      <span className="work-card-meta__cat mono">
                        {item.num} · {item.category}
                      </span>
                      {item.badge && <span className="work-badge mono">{item.badge}</span>}
                      {item.secondaryBadge && (
                        <span className="work-badge mono">{item.secondaryBadge}</span>
                      )}
                    </div>

                    <h4 className="work-card-title">{item.title}</h4>
                    <p className="work-card-desc">{item.description}</p>
                  </div>

                  <div className="work-card-foot">
                    <div className="work-chips-row">
                      {item.chips.map((ch) => (
                        <span key={ch} className="work-chip mono">
                          {ch}
                        </span>
                      ))}
                    </div>

                    {!isComingSoon && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="work-cta"
                        data-cursor="Open"
                        aria-label={`${item.linkLabel.replace(/[↗→↓]+/g, '').trim()} — ${item.title}`}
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

        {/* 02.2 — Analytics Case Studies */}
        <div id={casesSub.id} className="work-subsection work-subsection--spaced">
          <div className="work-subhead work-reveal">
            <h3 className="work-subhead__row">
              <span className="work-subhead__pill mono">{casesSub.num}</span>
              <span className="work-subhead__title">{casesSub.title}</span>
            </h3>
            <p className="work-subhead__lead">{casesSub.lead}</p>
          </div>

          <div className="work-cases-stack">
            {featuredCases.map((item, idx) => {
              const flip = idx % 2 === 1;
              const hook = CASE_HOOKS[item.title] || '';
              const isSaas = item.mockType === 'gauge';
              return (
                <article
                  key={item.title}
                  className={`work-case-card work-reveal ${flip ? 'work-case-card--flip' : ''}`}
                >
                  <div className="work-case-card__text">
                    <div className="work-card-meta">
                      <span className="work-card-meta__cat mono">
                        {item.num} · {item.category}
                      </span>
                    </div>

                    <h4 className="work-card-title">{item.title}</h4>
                    {hook && <p className="work-case-card__hook">{hook}</p>}

                    <div className="work-diag-grid">
                      <div className="work-diag-cell">
                        <span className="work-diag-label mono">THE QUESTION</span>
                        <p className="work-diag-val">{renderBoldMetrics(item.question)}</p>
                      </div>
                      <div className="work-diag-cell">
                        <span className="work-diag-label mono">WHAT I FOUND</span>
                        <p className="work-diag-val">{renderBoldMetrics(item.found)}</p>
                      </div>
                      <div className="work-diag-cell">
                        <span className="work-diag-label mono">LIKELY DRIVER</span>
                        <p className="work-diag-val">{renderBoldMetrics(item.likelyDriver)}</p>
                      </div>
                      <div className="work-diag-cell">
                        <span className="work-diag-label mono">RECOMMENDATION</span>
                        <p className="work-diag-val">{renderBoldMetrics(item.recommendation)}</p>
                      </div>
                    </div>

                    <div className="work-card-foot">
                      <div className="work-chips-row">
                        {item.chips.map((ch) => (
                          <span key={ch} className="work-chip mono">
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
                        aria-label={`View ${item.title} case study on GitHub`}
                      >
                        {item.linkLabel}
                      </a>
                    </div>
                  </div>

                  <div className="work-case-card__visual">
                    <div
                      className={`work-media work-media--shot ${isSaas ? 'work-media--saas' : 'work-media--ecom'}`}
                    >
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
                  <div className="work-intern-card__intro">
                    <div className="work-card-meta">
                      <span className="work-card-meta__cat mono">
                        {internshipCase.num} · {internshipCase.category}
                      </span>
                    </div>
                    <h4 className="work-card-title">{internshipCase.title}</h4>
                    <p className="work-intern-card__lead">
                      {internshipCase.question}
                    </p>
                  </div>
                  <a
                    href={internshipCase.url}
                    target="_blank"
                    rel="noreferrer"
                    className="work-cta"
                    data-cursor="Open"
                    aria-label="View all four Prodigy InfoTech case studies on GitHub"
                  >
                    {internshipCase.linkLabel}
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
                      aria-label={`View ${tile.title} (${tile.dataset}) on GitHub`}
                    >
                      <span className="work-intern-tile__title">{tile.title}</span>
                      <span className="work-intern-tile__meta mono">{tile.dataset}</span>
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
