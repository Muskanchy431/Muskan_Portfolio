export interface StatItem {
  prefix?: string;
  value: string;
  suffix: string;
  label: string;
}

export const SQL_WEAVER_URL = '';

export interface ProjectItem {
  num: string;
  category: string;
  title: string;
  badge?: string;
  description: string;
  chips: [string, string, string, string];
  url: string;
  linkLabel: string;
  comingSoonLabel?: string;
  image?: string;
  imageAlt?: string;
  mockType: 'gauge' | 'heatmap' | 'chat' | 'velora' | 'clickfix' | 'sqlweaver';
}

export interface BuildItem extends ProjectItem {
  subSection: 'builds';
}

export interface CaseStudyItem {
  num: string;
  category: string;
  title: string;
  question: string;
  found: string;
  rootCause: string;
  recommendation: string;
  chips: string[];
  url: string;
  linkLabel: string;
  image?: string;
  imageAlt?: string;
  illustrativeLabel?: string;
  extraLinks?: { label: string; url: string }[];
  mockType: 'gauge' | 'heatmap' | 'chat' | 'prodigy';
}

export interface JourneyItem {
  year: string;
  title: string;
  org: string;
  detail: string;
}

export interface AwardCounter {
  num: string;
  suffix: string;
  label: string;
  sub: string;
}

export interface CertItem {
  title: string;
  issuer: string;
  year: string;
}

export interface ManifestoSegment {
  text: string;
  accent?: boolean;
}

export const PERSON = {
  firstName: 'Muskan',
  fullName: 'Muskan Chaudhary',
  roleLines: ['DATA', 'ANALYST.'] as const,
  roleKicker: 'Data · Business · Revenue & Commercial Analytics',
  tagline:
    'Data & Business Analyst auditing 100K+ user records and 761K+ behavioral events using SQL, Python, and Power BI to turn churn, pricing leakage, and margin decline into commercial growth.',
  availability: 'Bengaluru · open to Data, Business & Commercial Analyst roles in India and Nepal',
  email: 'muskanchy.431@gmail.com',
  emailLocal: 'muskanchy.431',
  emailDomain: '@gmail.com',
  github: 'https://github.com/Muskanchy431',
  linkedin: 'https://www.linkedin.com/in/muskan-chaudhary431/',
  // TODO(Muskan): Add Muskan_Chaudhary_Resume_India.pdf and Muskan_Chaudhary_Resume_Nepal.pdf to /public (public/resume.pdf currently exists as fallback)
  resume: './Muskan_Chaudhary_Resume_India.pdf',
  resumeIndia: './Muskan_Chaudhary_Resume_India.pdf',
  resumeNepal: './Muskan_Chaudhary_Resume_Nepal.pdf',
  locationIndia: 'Bengaluru, Karnataka',
  phoneIndia: '+91 6360657171',
  locationNepal: 'Jhapa, Nepal',
  phoneNepal: '+977 9810319499',
  location: 'Bengaluru, Karnataka',
  year: '2026',
};

export const ABOUT = {
  label: 'About me',
  manifesto: [
    { text: 'I audit ' },
    { text: 'revenue systems', accent: true },
    { text: ', isolate why ' },
    { text: 'funnels leak', accent: true },
    { text: ', and engineer ' },
    { text: 'automated analytics', accent: true },
    { text: ' that turn multi-table chaos into ' },
    { text: 'commercial clarity.', accent: true },
  ] as ManifestoSegment[],
  paragraphs: [
    'In my e-commerce case study across 7 relational tables and 761K events, 2025 revenue fell 12% ($0.81M to $0.71M) and profit dropped 13% ($289K to $252K). Breaking down active buyers, order frequency, and ticket size showed buyers fell 14.1% while AOV rose (~$141 to ~$146)—and 20% discounts cut margin to 19.4% vs 35.5% without discounts.',
    'Beyond SQL and Power BI audits, I build software that makes analysis harder to get wrong: InsightQ (a client-side React, Pyodide, and SQL analytics platform verified against Python reference calculations on 3 datasets of 20K–138K rows) and ClickFix, my mentor-approved final-year home-services capstone.',
    'Final-year BCA (Cybersecurity) student at Jain (Deemed-to-be University), Bengaluru (CGPA 8.47/10, 2023–2026), targeting Data Analyst, Business Analyst, and Revenue & Commercial Analytics roles across India and Nepal.',
  ],
  stats: [
    { prefix: '$', value: '14.27', suffix: 'M', label: 'Net SaaS Revenue Audited' },
    { value: '761', suffix: 'K+', label: 'Events Modeled' },
    { value: '100', suffix: 'K+', label: 'User Records' },
    { value: '8.47', suffix: '/10', label: 'BCA Cybersecurity CGPA' },
  ] as StatItem[],
};

export const WORK: {
  label: string;
  subSections: { id: string; num: string; title: string; lead: string }[];
  builds: BuildItem[];
  caseStudies: CaseStudyItem[];
} = {
  label: 'Selected work',
  subSections: [
    {
      id: 'work-builds',
      num: '02A',
      title: 'AI & Product Builds',
      lead: "I don't only analyse data. I build tools that make analysis faster and harder to get wrong.",
    },
    {
      id: 'work-cases',
      num: '02B',
      title: 'Analytics Case Studies',
      lead: 'Root-cause diagnostics across multi-table revenue, churn, funnel, and margin datasets.',
    },
  ],
  builds: [
    {
      subSection: 'builds',
      num: '01',
      category: 'Automated Analytics Platform · Flagship',
      title: 'InsightQ — Automated Analytics Platform',
      description:
        'Browser-based analytics platform: CSV/Excel upload to dashboards, RFM segments, forecasts, confidence-scored recommendations, and executive PDF reports via in-browser Python (Pyodide) and SQL workbenches—all client-side. Includes built-in identifier, small-sample, confounding, and claim-validation safeguards, verified against independent Python reference calculations on 3 datasets (20K–138K rows).',
      chips: ['React', 'TypeScript', 'Pyodide', 'SQL'],
      url: 'https://insightq-nu.vercel.app/',
      linkLabel: 'Open live demo ↗',
      image: './projects/insightq.webp',
      imageAlt: 'InsightQ Automated Analytics Platform browser interface showing dataset upload and sample e-commerce datasets',
      mockType: 'chat',
    },
    {
      subSection: 'builds',
      num: '02',
      category: 'Customer Intelligence Dashboard',
      title: 'Velora Hub — Customer Intelligence Dashboard',
      description:
        'A browser-based customer intelligence dashboard featuring Executive Workflows (Overview, Customers, Segments, Investigator, Actions, Reports) and Systems & Governance views (Analytics, Predictions, Alerts, Journeys). Lets users upload spreadsheets up to 100K rows or explore curated datasets—IBM Telco Customer Churn (7,043 records), UCI Online Retail II (1,067,371 records), and UCI Bank Marketing (41,188 records)—with plain-English business questions.',
      chips: ['CSV / XLSX Upload', 'Segments & Churn', 'Investigator', 'Sample Datasets'],
      url: 'https://velora-hub-dashboard.vercel.app/',
      linkLabel: 'Open live dashboard ↗',
      image: './projects/velora.webp',
      imageAlt: 'Velora Hub Customer Intelligence dashboard overview showing workflow navigation and dataset uploader',
      mockType: 'velora',
    },
    {
      subSection: 'builds',
      num: '03',
      category: 'Home Services Platform',
      badge: 'Final-year project · mentor approved',
      title: 'ClickFix — Home Services Platform',
      description:
        'My final-year capstone: a home-services booking platform, designed, built and documented end to end, then reviewed and approved by my mentor. It shows I can take an idea from requirements to a working product. The live site includes city search (Delhi, Mumbai, Bangalore, Hyderabad), service category filters, duration and pricing cards with verified-only filtering, and a six-step booking workflow.',
      chips: ['Service Marketplace', 'City Search', 'Category Filters', 'Booking Flow'],
      url: 'https://clickfix-home-services.vercel.app/index.html#services',
      linkLabel: 'Open live project ↗',
      image: './projects/clickfix.webp',
      imageAlt: 'ClickFix home-services booking platform displaying category filters and service cards with pricing and ratings',
      mockType: 'clickfix',
    },
    {
      subSection: 'builds',
      num: '04',
      category: 'Natural-Language-to-SQL Engine',
      title: 'SQL Weaver — Natural-Language-to-SQL Engine',
      description:
        'Ask a question in plain English; get a SQL query, its results and the logic behind them, for any dataset you upload. Built for correct, verifiable answers, not plausible-looking ones.',
      chips: ['NL-to-SQL', 'Query Results', 'Logic Breakdown', 'Dataset Upload'],
      url: SQL_WEAVER_URL,
      linkLabel: 'Open live project ↗',
      comingSoonLabel: 'Live link coming soon',
      mockType: 'sqlweaver',
    },
  ],
  caseStudies: [
    {
      num: '01',
      category: 'Commercial & Margin BI · Flagship',
      title: 'E-Commerce Revenue Decline & Profitability',
      question: 'What caused the 12% 2025 revenue drop ($0.81M to $0.71M) and 13% profit fall ($289K to $252K)?',
      found:
        'Across 7 relational tables (20K customers, 33.6K orders, 120K sessions, 761K events): active buyers fell 14.1% and orders fell 15.5% while AOV rose (~$141 to ~$146); 20% discounts yielded 19.4% margin vs 35.5% at 0%.',
      rootCause:
        'Volume loss in active buyers across all categories and pre-checkout cart friction drove decline—not pricing—while blanket 20% discounting cut margins.',
      recommendation:
        'Shift spend from blanket discounting toward lapsed-buyer reactivation and checkout friction fixes.',
      chips: ['Python', 'Power BI', 'Power Query', 'MySQL'],
      url: 'https://github.com/Muskanchy431/ecommerce-revenue-decline-profitability',
      linkLabel: 'View on GitHub ↗',
      image: './case-studies/ecommerce-root-cause.png',
      imageAlt: 'E-Commerce Revenue Decline Power BI Root Cause Analysis dashboard screenshot',
      mockType: 'heatmap',
    },
    {
      num: '02',
      category: 'Product & SaaS Analytics · Flagship',
      title: 'Product Analytics & SaaS Growth Analysis',
      question: 'Where do users drop off, leak revenue, and churn across the SaaS lifecycle?',
      found:
        'Across 100K user records and $14.27M net SaaS revenue: 20.4% onboarding drop-off, $1.27M in failed/pending payments, and 4.5x higher churn for users with 3+ support tickets (34.64% vs 7.65% at 0 tickets).',
      rootCause:
        'Activation stalls between dashboard entry and project creation, while unresolved ticket clusters signal churn well before billing fails.',
      recommendation:
        'Streamline first-project onboarding, automate recovery on $1.27M pending/failed payments, and route 2+ ticket accounts to proactive support.',
      chips: ['SQL', 'Python', 'Power BI', 'DuckDB'],
      url: 'https://github.com/Muskanchy431/product-analytics-and-saas-growth',
      linkLabel: 'View on GitHub ↗',
      image: './case-studies/saas-overview.png',
      imageAlt: 'Product Analytics and SaaS Growth Power BI Executive Overview dashboard screenshot',
      mockType: 'gauge',
    },
    {
      num: '03',
      category: 'Data Science Internship · Prodigy InfoTech',
      title: 'Internship Case Studies (4 Repositories)',
      question: 'What targeting, sentiment, traffic, and growth decisions emerge across four business datasets?',
      found:
        'Bank conversion 11.27% across 41K contacts (cellular 14.7% vs tel 5.2%); 75K tweets (30.2% negative); 2,976 traffic intervals (rush 181/15m); 217 countries separated from aggregates (3.02B to 8.14B).',
      rootCause:
        'Leakage checks reshaped findings: dropping call duration cut Decision Tree recall from 0.52 to 0.25, and traffic labels were derived circularly from vehicle totals.',
      recommendation:
        'Target cellular prior-responders and cap 11+ calls (3.1% conv.), strip aggregates before country ranking, and audit leakage first. Awarded Manager LOR.',
      chips: ['Python', 'scikit-learn', 'Pandas', 'NLTK'],
      url: 'https://github.com/Muskanchy431/Predictive-Marketing-Analytics-Customer-Conversion-Intelligence',
      linkLabel: 'Primary Repo on GitHub ↗',
      illustrativeLabel: 'Illustrative',
      extraLinks: [
        {
          label: 'Population (217) ↗',
          url: 'https://github.com/Muskanchy431/Global-Demographic-Trend-Analysis-Strategic-Insights-Dashboard',
        },
        {
          label: 'Bank Tree (41K) ↗',
          url: 'https://github.com/Muskanchy431/Predictive-Marketing-Analytics-Customer-Conversion-Intelligence',
        },
        {
          label: 'Sentiment (75K) ↗',
          url: 'https://github.com/Muskanchy431/Brand-Reputation-Analytics-using-Twitter-Sentiment-Modeling',
        },
        {
          label: 'Traffic (2,976) ↗',
          url: 'https://github.com/Muskanchy431/Urban-Traffic-Analytics-Operational-Decision-Intelligence',
        },
      ],
      mockType: 'prodigy',
    },
  ],
};

// TODO(Muskan): Confirm whether "SQL & BI Foundations — Analytics Labs (2023)" or "Data & Revenue Analytics Track" should be restored; removed because neither is on your résumé.
export const JOURNEY = {
  label: 'Journey',
  titleLines: ['LEARNING', 'OUT LOUD.'] as const,
  startYear: 2023,
  endYear: 2026,
  items: [
    {
      year: '2026 · 2023–2026',
      title: 'BCA (CYBERSECURITY)',
      org: 'Jain (Deemed-to-be University), Bengaluru',
      detail: 'CGPA 8.47 / 10',
    },
    {
      year: '2025 · JULY – AUG',
      title: 'DATA SCIENCE INTERN',
      org: 'Prodigy InfoTech',
      detail: '4 Python case studies (217 countries, 41K bank, 75K tweets, 2,976 traffic) · Manager Letter of Recommendation',
    },
    {
      year: 'CERTIFICATIONS',
      title: 'CREDENTIALS & SIMULATIONS',
      org: 'Google · Forage · EC-Council',
      detail: 'Google Data Analytics Certificate · Forage job simulations (Deloitte Australia & Tata Group GenAI) · Certified Ethical Hacker (CEH)',
    },
  ] as JourneyItem[],
};

export interface SkillGroup {
  category: string;
  items: string[];
}

// TODO(Muskan): Confirm whether advanced SQL techniques (e.g., CTEs, window functions, stored procedures) should be listed under Programming & Databases; excluded until confirmed.
export const SKILLS = {
  label: 'Toolkit',
  titleLines: ['EVERYTHING', 'IN ORBIT.'] as const,
  groups: [
    {
      category: 'Analysis',
      items: [
        'Revenue & Margin Analysis',
        'Pricing & Discount Analysis',
        'Subscription Metrics (retention, churn, AOV)',
        'Cohort & Churn Analysis',
        'Funnel Analysis',
        'Root-Cause Analysis',
        'Data Cleaning',
        'Exploratory Data Analysis',
      ],
    },
    {
      category: 'Business Intelligence & Excel',
      items: [
        'Power BI (DAX, Power Query, Data Modeling)',
        'Data Visualization',
        'Dashboards',
        'Excel (Pivot Tables, XLOOKUP)',
      ],
    },
    {
      category: 'Programming & Databases',
      items: [
        'SQL (PostgreSQL, MySQL; Joins)',
        'Python (Pandas, NumPy, Matplotlib, Seaborn, scikit-learn)',
      ],
    },
    {
      category: 'Professional Skills',
      items: [
        'Data Storytelling',
        'Written Communication',
        'Analytical Thinking',
        'Attention to Detail',
        'Business Problem Solving',
      ],
    },
  ] as SkillGroup[],
  orbitItems: [
    'SQL',
    'Python',
    'Power BI',
    'DAX',
    'Power Query',
    'PostgreSQL',
    'MySQL',
    'Excel',
    'Pandas',
    'NumPy',
    'scikit-learn',
    'Revenue & Margin',
    'Pricing & Discounts',
    'Cohort & Churn',
    'Funnel Analysis',
    'Root-Cause BI',
  ],
};

// TODO(Muskan): Confirm final résumé metric wording if Proof counters should be adjusted.
export const AWARDS = {
  label: 'Proof',
  counters: [
    { num: '761K', suffix: '+', label: 'Events Modeled', sub: '7-Table E-Commerce BI' },
    { num: '100K', suffix: '+', label: 'Users Audited', sub: 'SaaS Funnel & Churn' },
    { num: '138K', suffix: '+', label: 'Rows Verified', sub: 'InsightQ Python Checks' },
    { num: '4', suffix: '', label: 'Case Studies', sub: 'Prodigy InfoTech LOR' },
  ] as AwardCounter[],
  certifications: [
    {
      title: 'Data Analytics Professional Certificate',
      issuer: 'Google',
      year: 'Certificate',
    },
    {
      title: 'Deloitte Australia Data Analytics',
      issuer: 'Forage · Job simulation',
      year: 'Job simulation',
    },
    {
      title: 'Certified Ethical Hacker (CEH)',
      issuer: 'EC-Council',
      year: 'Certification',
    },
    {
      title: 'Tata Group GenAI-Powered Data Analytics',
      issuer: 'Forage · Job simulation',
      year: 'Job simulation',
    },
    {
      title: 'Letter of Recommendation — Top Performance',
      issuer: 'Prodigy InfoTech',
      year: '2025',
    },
    {
      title: 'BCA (Cybersecurity) · CGPA 8.47 / 10',
      issuer: 'Jain University, Bengaluru',
      year: '2023–2026',
    },
  ] as CertItem[],
};

export const CONTACT = {
  label: 'Contact',
  headlineLines: ["LET'S", 'TALK'] as const,
  availability: 'Open to Data Analyst and Business Analyst roles in India and Nepal',
  regions: {
    india: {
      id: 'india' as const,
      label: 'India',
      location: 'Bengaluru, Karnataka',
      phoneDisplay: '+91 6360657171',
      telHref: 'tel:+916360657171',
      resumeUrl: './Muskan_Chaudhary_Resume_India.pdf',
      resumeLabel: 'Résumé (India PDF)',
    },
    nepal: {
      id: 'nepal' as const,
      label: 'Nepal',
      location: 'Jhapa, Nepal',
      phoneDisplay: '+977 9810319499',
      telHref: 'tel:+9779810319499',
      resumeUrl: './Muskan_Chaudhary_Resume_Nepal.pdf',
      resumeLabel: 'Résumé (Nepal PDF)',
    },
  },
  links: [
    { label: 'GitHub', url: PERSON.github, cursor: 'Open' },
    { label: 'LinkedIn', url: PERSON.linkedin, cursor: 'Open' },
  ],
};
