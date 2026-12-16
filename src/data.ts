export interface StatItem {
  prefix?: string;
  value: string;
  suffix: string;
  label: string;
}

export const SQL_WEAVER_URL = 'https://sql-weaver-nhb8nun5i-muskan-55d9.vercel.app/';

export const CEH_STATUS: 'UNSET' | 'certified' | 'trained' = 'certified';

export interface DemoVideo {
  src: string;
  title: string;
  duration: string;
  liveUrl: string;
}

export interface ProjectHighlight {
  label: string;
  text: string;
}

export interface ProjectItem {
  num: string;
  category: string;
  title: string;
  badge?: string;
  secondaryBadge?: string;
  description: string;
  highlights?: ProjectHighlight[];
  chips: string[];
  url: string;
  linkLabel: string;
  comingSoonLabel?: string;
  image?: string;
  imageAlt?: string;
  demoVideo?: DemoVideo;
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
  likelyDriver: string;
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
  tasks?: string;
  footer?: string;
  pdfUrl?: string;
  pdfActionLabel?: string;
  badgeUrl?: string;
  verifyUrl?: string;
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
  // Regional résumé PDFs in /public (Muskan_Chaudhary_Resume_India.pdf & Muskan_Chaudhary_Resume_Nepal.pdf)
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
    'BCA (Cybersecurity) graduate of Jain (Deemed-to-be University), Bengaluru (CGPA 8.47/10, 2023–2026), targeting Data Analyst, Business Analyst, and Revenue & Commercial Analytics roles across India and Nepal.',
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
      num: '02.1',
      title: 'AI & Product Builds',
      lead: "I don't only analyze data. I build tools that make analysis faster and harder to get wrong.",
    },
    {
      id: 'work-cases',
      num: '02.2',
      title: 'Analytics Case Studies',
      lead: 'Root-cause diagnostics across multi-table revenue, churn, funnel and margin datasets.',
    },
  ],
  builds: [
    {
      subSection: 'builds',
      num: '01',
      category: 'Flagship · Automated Analytics Platform',
      title: 'InsightQ — Automated Analytics Platform',
      description:
        'Upload CSV or Excel files for automated dashboards, RFM segments, forecasts, confidence-scored recommendations, and executive PDFs using in-browser Python and SQL. Verified against independent Python calculations across three datasets (20K–138K rows).',
      chips: ['React', 'TypeScript', 'Pyodide', 'SQL'],
      url: 'https://insightq-nu.vercel.app/',
      linkLabel: 'Open live demo ↗',
      image: './projects/insightq.webp',
      imageAlt: 'InsightQ Executive Dashboard showing Retail Sales KPIs, confidence recommendations, and 99/100 data trust score',
      demoVideo: {
        src: '/videos/insightq-demo.mp4',
        title: 'InsightQ — 52s Narrated Product Walkthrough',
        duration: '0:52',
        liveUrl: 'https://insightq-nu.vercel.app/',
      },
      mockType: 'chat',
    },
    {
      subSection: 'builds',
      num: '02',
      category: 'Customer Intelligence Dashboard',
      title: 'Velora Hub — Customer Intelligence Dashboard',
      description:
        'Customer intelligence dashboard featuring Executive Workflows (Overview, Customers, Segments, Investigator, Actions, Reports) and Governance views (Analytics, Predictions, Alerts, Journeys). Supports CSV, XLSX, TSV, and JSON uploads up to 100K rows plus sample datasets.',
      chips: ['React', 'TypeScript', 'Recharts', 'tRPC'],
      url: 'https://velora-hub-dashboard.vercel.app/',
      linkLabel: 'Open live dashboard ↗',
      image: './projects/velora.webp',
      imageAlt: 'Velora Hub Customer Intelligence dashboard overview showing workflow navigation and dataset uploader',
      demoVideo: {
        src: '/videos/velora-hub-demo.mp4',
        title: 'Velora Hub — 53s Narrated Product Walkthrough',
        duration: '0:53',
        liveUrl: 'https://velora-hub-dashboard.vercel.app/',
      },
      mockType: 'velora',
    },
    {
      subSection: 'builds',
      num: '03',
      category: 'Home Services Platform',
      badge: 'Final-year project · mentor approved',
      secondaryBadge: 'Academic capstone · demo data',
      title: 'ClickFix — Home Services Platform',
      description:
        'Multi-page static web capstone with 20 service categories, city search (Delhi, Mumbai, Bangalore, Hyderabad), professional profiles, a booking form, customer and pro login, three plans (₹0 / ₹399 / ₹1,299/mo with monthly/yearly toggle), and a contact form.',
      chips: ['HTML', 'CSS', 'JavaScript'],
      url: 'https://clickfix-home-services.vercel.app/index.html#services',
      linkLabel: 'Open live project ↗',
      image: './projects/clickfix.webp',
      imageAlt: 'ClickFix home-services booking platform displaying category filters and service cards with pricing and ratings',
      mockType: 'clickfix',
    },
    {
      subSection: 'builds',
      num: '04',
      category: 'NL-to-SQL Engine',
      badge: 'Shipped · Live',
      title: 'SQL Weaver — Natural-Language-to-SQL Engine',
      description:
        'In-browser natural-language-to-SQL engine turning plain-English questions into verified SQLite queries and live results—zero external API keys. Upload multi-sheet CSV, Excel, or ODS files (up to 500K rows/sheet) via sql.js WebAssembly.',
      highlights: [
        {
          label: 'Deterministic Semantic Compiler:',
          text: 'Compiles relational division ("only"), exclusions ("never"), Top-N, MoM/YoY growth, medians, outliers, and Pareto 80/20 directly from schemas.',
        },
        {
          label: 'Full Audit Trail:',
          text: 'Surfaces inspectable QUERY.SQL, OUTPUT.JSON, and plain-English EXPLAIN.TXT verified from returned rows.',
        },
        {
          label: 'Zero-Backend Privacy & Scale:',
          text: 'Client-side sql.js WebAssembly worker with schema profiling, row filtering, pagination, and CSV/JSON export.',
        },
      ],
      chips: [
        'SQLite (sql.js)',
        'TypeScript',
        'Semantic SQL Compiler',
        'WebAssembly',
        'Multi-Sheet Ingestion',
        'Data Profiling',
      ],
      url: SQL_WEAVER_URL,
      linkLabel: 'Open live workspace ↗',
      // Optional image hook: add public/sql-weaver-preview.png and set image: './sql-weaver-preview.png' below to swap from the terminal preview.
      mockType: 'sqlweaver',
    },
  ],
  caseStudies: [
    {
      num: '01',
      category: 'Product & SaaS Analytics · Flagship',
      title: 'Product Analytics & SaaS Growth Analysis',
      question: 'Where do users drop in onboarding, payments fail or pend, and churn concentrate?',
      found:
        '20.43% drop from dashboard to project creation; $1.27M in failed/pending payments; users with 3+ tickets show 34.64% churn vs 7.65% at 0 tickets (4.5x).',
      likelyDriver:
        'Largest event-reach gap is Dashboard to Project (20,029 users); higher snapshot churn is associated with 3+ tickets, and 60.98% of tickets are technical, login, or billing.',
      recommendation:
        'Test a guided first-project checklist, inspect retry outcomes on failed/pending transactions and 75 unpaid accounts, and escalate at the second ticket.',
      chips: ['SQL', 'Python', 'Power BI', 'DuckDB'],
      url: 'https://github.com/Muskanchy431/product-analytics-and-saas-growth',
      linkLabel: 'View on GitHub ↗',
      image: './case-studies/saas-overview.png',
      imageAlt: 'Product Analytics and SaaS Growth Power BI Executive Overview dashboard screenshot',
      mockType: 'gauge',
    },
    {
      num: '02',
      category: 'Commercial & Margin BI · Flagship',
      title: 'E-Commerce Revenue Decline & Profitability',
      question: 'What drove 2025 revenue from $0.81M to $0.71M (−12%) and profit from $289K to $252K (−13%)?',
      found:
        'Active buyers fell 14.14% and orders fell 15.52%, while AOV rose ($141 to $146); 20% discounts were associated with a 19.43% margin vs 35.53% at 0%.',
      likelyDriver:
        'Active buyers dropped across all categories alongside cart-to-checkout drop-off (55.09% of cart sessions reached checkout); 20% discounts were associated with a lower margin (19.43% vs 35.53% at 0%).',
      recommendation:
        'Focus win-back campaigns on lapsed 2024 and one-time buyers, streamline cart-to-checkout flow, and re-evaluate blanket 15%–20% discount tiers.',
      chips: ['Python', 'Power BI', 'Power Query', 'MySQL'],
      url: 'https://github.com/Muskanchy431/ecommerce-revenue-decline-profitability',
      linkLabel: 'View on GitHub ↗',
      image: './case-studies/ecommerce-root-cause.png',
      imageAlt: 'E-Commerce Revenue Decline Power BI profitability and driver analysis dashboard screenshot',
      mockType: 'heatmap',
    },
    {
      num: '03',
      category: 'Data Science Internship · Prodigy InfoTech',
      title: 'Internship case studies',
      question:
        'Four end-to-end Python case studies documented on GitHub with business recommendations — awarded Manager Letter of Recommendation.',
      found: '',
      likelyDriver: '',
      recommendation: '',
      chips: ['Python', 'scikit-learn', 'Pandas', 'NLTK'],
      url: 'https://github.com/Muskanchy431?tab=repositories',
      linkLabel: 'View all four on GitHub ↗',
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
      detail: 'Graduated 2026 · CGPA 8.47 / 10',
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
      org: 'Google · Oracle · Forage · EC-Council',
      detail:
        (CEH_STATUS as string) === 'trained'
          ? 'Google Data Analytics Certificate · Oracle Fusion Cloud HCM Foundations Associate · EC-Council CEH (training completed) · Forage job simulations (Deloitte Australia & Tata Group GenAI)'
          : 'Google Data Analytics Certificate · Oracle Fusion Cloud HCM Foundations Associate · EC-Council CEH · Forage job simulations (Deloitte Australia & Tata Group GenAI)',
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
      title: 'Google Data Analytics Professional Certificate',
      issuer: 'Google via Coursera · June 6, 2025',
      footer: 'Verify ↗',
      pdfUrl: '/certificates/google-data-analytics-certificate.pdf',
      verifyUrl: 'https://coursera.org/verify/professional-cert/I95PHCDQE6SL',
    },
    {
      title: 'Data Analytics Job Simulation',
      issuer: 'Deloitte Australia · Forage · June 2025',
      tasks: 'Tasks: data analysis, forensic technology',
      footer: 'Forage verification code: ShDP4S7MoFxpcn8CE',
      pdfUrl: '/certificates/deloitte-australia-data-analytics-job-simulation.pdf',
    },
    {
      title: 'GenAI Powered Data Analytics Job Simulation',
      issuer: 'Tata Group · Forage · June 2025',
      tasks:
        'Tasks: exploratory data analysis and risk profiling, predicting delinquency with AI, data storytelling for collections strategy, AI-driven collections strategy',
      footer: 'Forage verification code: msp28pHqGYtWn48w7',
      pdfUrl: '/certificates/tata-genai-data-analytics-job-simulation.pdf',
    },
    {
      title: 'Oracle Fusion Cloud Applications HCM Certified Foundations Associate',
      issuer: 'Oracle University · March 31, 2025',
      footer: 'Certificate ID: 101405345OMBPHCMCFA1',
      pdfUrl: '/certificates/oracle-hcm-foundations-associate-certificate.pdf',
    },
    (CEH_STATUS as string) === 'certified'
      ? {
          title: 'Certified Ethical Hacker (CEH)',
          issuer: 'EC-Council · Issued April 22, 2026',
          footer: 'Certification no. ECC2867031945',
          pdfUrl: '/certificates/ec-council-ceh-certificate.pdf',
          badgeUrl: '/certificates/ec-council-ceh-badge.png',
        }
      : (CEH_STATUS as string) === 'trained'
        ? {
            title: 'CEH — training completed',
            issuer: 'EC-Council',
            footer: 'EC-Council CEH Trained badge',
            pdfUrl: '/certificates/ec-council-ceh-certificate.pdf',
          }
        : {
            title: 'Certified Ethical Hacker (CEH) — pending verification',
            issuer: 'EC-Council',
            footer: 'Owner verification pending (ECC2867031945)',
            pdfUrl: '/certificates/ec-council-ceh-certificate.pdf',
          },
    {
      title: 'Letter of Recommendation — Top Performance',
      issuer: 'Prodigy InfoTech · 2025',
      pdfUrl: '/certificates/prodigy-infotech-lor.pdf',
      pdfActionLabel: 'View Letter ↗',
    },
    {
      title: 'BCA (Cybersecurity) · CGPA 8.47 / 10',
      issuer: 'Jain (Deemed-to-be University), Bengaluru · 2023–2026',
      footer: 'Completed 2026',
    },
  ] as CertItem[],
};

export const CONTACT = {
  label: 'Contact',
  headlineLines: ["LET'S", 'TALK'] as const,
  tagline: "Bring me messy data. I'll bring you decisions.",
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
