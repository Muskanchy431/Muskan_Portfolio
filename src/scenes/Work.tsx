import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { WORK, type CaseStudyItem, type DemoVideo } from '../data';
import { VideoDemoModal } from '../components/VideoDemoModal';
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

interface ProjectDemoThumbnailProps {
  image: string;
  demoVideo: DemoVideo;
  projectTitle: string;
  onOpen: (trigger: HTMLButtonElement) => void;
}

function ProjectDemoThumbnail({
  image,
  demoVideo,
  projectTitle,
  onOpen,
}: ProjectDemoThumbnailProps) {
  const [previewing, setPreviewing] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const previewRef = useRef<HTMLVideoElement>(null);

  const stopPreview = () => {
    if (previewRef.current) {
      previewRef.current.pause();
      previewRef.current.currentTime = 0;
    }
    setPreviewReady(false);
    setPreviewing(false);
  };

  return (
    <button
      type="button"
      className="work-media work-demo-thumbnail"
      aria-label={`Watch the ${demoVideo.duration} narrated ${projectTitle} walkthrough`}
      data-cursor="Watch"
      onMouseEnter={() => {
        if (window.matchMedia('(hover: hover)').matches) {
          setPreviewReady(false);
          setPreviewing(true);
        }
      }}
      onMouseLeave={stopPreview}
      onClick={(event) => onOpen(event.currentTarget)}
    >
      <img
        src={image}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="work-media__img work-media__img--cover"
      />
      {previewing && (
        <video
          ref={previewRef}
          src={demoVideo.src}
          muted
          loop
          autoPlay
          playsInline
          preload="none"
          aria-hidden="true"
          className={`work-demo-thumbnail__preview ${previewReady ? 'is-ready' : ''}`}
          onLoadedData={() => setPreviewReady(true)}
        />
      )}
      <span className="work-demo-thumbnail__badge mono" aria-hidden="true">
        ▶ Watch demo · {demoVideo.duration}
      </span>
    </button>
  );
}

function SqlWeaverTerminalPreview() {
  return (
    <div
      className="work-media work-term"
      role="img"
      aria-label="SQL Weaver V1.1 dark-mode in-browser SQLite workspace terminal showing query compilation for ecommerce_orders.xlsx"
    >
      <div className="work-term__grid-bg" aria-hidden="true" />
      <div className="work-term__chrome" aria-hidden="true">
        <div className="work-term__dots">
          <span className="work-term__dot work-term__dot--red" />
          <span className="work-term__dot work-term__dot--amber" />
          <span className="work-term__dot work-term__dot--green" />
        </div>
        <span className="work-term__brand mono">sql&gt; SQL_WEAVER V1.1</span>
        <div className="work-term__chrome-right">
          <span className="work-term__ws-pill mono">• WORKSPACE</span>
          <span className="work-term__env-tag mono">SQLITE · IN-BROWSER</span>
        </div>
      </div>

      <div className="work-term__body" aria-hidden="true">
        <div className="work-term__step">
          <span className="work-term__pill mono">01 · DATASET</span>
          <span className="work-term__meta mono">
            ecommerce_orders.xlsx · 59,163 rows · 52 cols · sqlite
          </span>
        </div>

        <div className="work-term__step">
          <span className="work-term__pill work-term__pill--q mono">02 · QUESTION</span>
          <span className="work-term__question mono">
            &quot;customers who ordered only on mobile&quot;
          </span>
        </div>

        <div className="work-term__code-card">
          <div className="work-term__code-head mono">QUERY.SQL</div>
          <pre className="work-term__pre mono">
            <code>
              <span className="tk-kw">SELECT</span> customer_id <span className="tk-kw">FROM</span> orders{'\n'}
              <span className="tk-kw">GROUP BY</span> customer_id{'\n'}
              <span className="tk-kw">HAVING</span> <span className="tk-fn">COUNT</span>(<span className="tk-kw">DISTINCT</span> <span className="tk-fn">LOWER</span>(<span className="tk-fn">TRIM</span>(device))) = <span className="tk-num">1</span>{'\n'}
              {'   '}<span className="tk-kw">AND</span> <span className="tk-fn">MAX</span>(<span className="tk-fn">LOWER</span>(<span className="tk-fn">TRIM</span>(device))) = <span className="tk-str">&apos;mobile&apos;</span>;
            </code>
          </pre>
        </div>
      </div>

      <div className="work-term__status mono" aria-hidden="true">
        <span className="work-term__status-dot" />
        <span>semantic-compiler · verified · 18.2ms · 0 API keys</span>
      </div>
    </div>
  );
}

export function Work(_props: WorkProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const demoTriggerRef = useRef<HTMLButtonElement>(null);
  const [activeDemo, setActiveDemo] = useState<DemoVideo | null>(null);

  const openDemo = useCallback((video: DemoVideo, trigger: HTMLButtonElement) => {
    demoTriggerRef.current = trigger;
    setActiveDemo(video);
  }, []);
  const closeDemo = useCallback(() => setActiveDemo(null), []);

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
              const demoVideo = item.demoVideo;
              return (
                <article
                  key={item.title}
                  className={`work-build-card work-reveal ${isComingSoon ? 'work-build-card--dashed' : ''}`}
                >
                  {item.image && demoVideo ? (
                    <ProjectDemoThumbnail
                      image={item.image}
                      demoVideo={demoVideo}
                      projectTitle={item.title}
                      onOpen={(trigger) => openDemo(demoVideo, trigger)}
                    />
                  ) : item.image ? (
                    <div className="work-media">
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        decoding="async"
                        className="work-media__img work-media__img--cover"
                      />
                    </div>
                  ) : item.mockType === 'sqlweaver' ? (
                    <SqlWeaverTerminalPreview />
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
                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="work-highlights">
                        {item.highlights.map((hl) => (
                          <li key={hl.label} className="work-highlights__item">
                            <strong className="work-highlights__label">{hl.label}</strong>{' '}
                            <span>{hl.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="work-card-foot">
                    <div
                      className={`work-chips-row ${item.mockType === 'sqlweaver' ? 'work-chips-row--tight' : ''}`}
                    >
                      {item.chips.map((ch) => (
                        <span key={ch} className="work-chip mono">
                          {ch}
                        </span>
                      ))}
                    </div>

                    {!isComingSoon && demoVideo && (
                      <div className="work-cta-row">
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
                        <button
                          type="button"
                          className="work-cta work-cta--secondary"
                          data-cursor="Watch"
                          aria-label={`Watch the ${demoVideo.duration} narrated ${item.title} walkthrough`}
                          onClick={(event) => openDemo(demoVideo, event.currentTarget)}
                        >
                          Watch demo ▶
                        </button>
                      </div>
                    )}
                    {!isComingSoon && !item.demoVideo && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel={item.mockType === 'sqlweaver' ? 'noopener noreferrer' : 'noreferrer'}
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
      {activeDemo && (
        <VideoDemoModal
          video={activeDemo}
          triggerRef={demoTriggerRef}
          onClose={closeDemo}
        />
      )}
    </section>
  );
}
