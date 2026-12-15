export interface StatItem {
  prefix?: string;
  value: string;
  suffix: string;
  label: string;
}

export interface ProjectItem {
  num: string;
  category: string;
  title: string;
  description: string;
  chips: [string, string, string, string];
  url: string;
  linkLabel: string;
  mockType: 'gauge' | 'heatmap' | 'chat';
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
  subSections: { id: string; num: string; title: string }[];
  projects: ProjectItem[];
} = {
  label: 'Selected work',
  subSections: [
    { id: 'work-builds', num: '02.1', title: 'AI & Product Builds' },
    { id: 'work-cases', num: '02.2', title: 'Analytics Case Studies' },
  ],
  projects: [
    {
      num: '01',
      category: 'Product & SaaS Analytics',
      title: 'SAAS GROWTH AUDIT',
      description:
        'Audited 100K users and $14.27M net revenue to isolate a 20.4% onboarding drop-off and $1.27M payment leakage.',
      chips: ['SQL', 'Python', 'Power BI', 'DAX'],
      url: 'https://github.com/Muskanchy431/product-analytics-and-saas-growth',
      linkLabel: 'View on GitHub ↗',
      mockType: 'gauge',
    },
    {
      num: '02',
      category: 'Commercial & Margin BI',
      title: 'REVENUE DECLINE BI',
      description:
        'Modeled 7 relational tables (761K events) exposing volume loss and 19.4% vs 35.5% discount margin impact.',
      chips: ['Python', 'Power BI', 'Power Query', 'Data Modeling'],
      url: 'https://github.com/Muskanchy431/ecommerce-revenue-decline-profitability',
      linkLabel: 'View on GitHub ↗',
      mockType: 'heatmap',
    },
    {
      num: '03',
      category: 'Automated Analytics App',
      title: 'INSIGHTQ PLATFORM',
      description:
        'Client-side React workbench running Pyodide Python, SQL, RFM segments, and validated executive PDFs.',
      chips: ['React', 'TypeScript', 'Pyodide', 'SQL'],
      url: 'https://insightq-nu.vercel.app/',
      linkLabel: 'Open Live Demo ↗',
      mockType: 'chat',
    },
  ],
};

export const JOURNEY = {
  label: 'Journey',
  titleLines: ['LEARNING', 'OUT LOUD.'] as const,
  startYear: 2023,
  endYear: 2026,
  items: [
    {
      year: '2026',
      title: 'BCA CYBERSECURITY',
      org: 'Jain (Deemed-to-be University), Bengaluru',
      detail: 'CGPA 8.47 / 10 · Data & Revenue Analytics Track',
    },
    {
      year: '2025',
      title: 'DATA SCIENCE INTERN',
      org: 'Prodigy InfoTech',
      detail: '4 Python case studies · Letter of Recommendation',
    },
    {
      year: '2023',
      title: 'SQL & BI FOUNDATIONS',
      org: 'Jain University · Analytics Labs',
      detail: 'PostgreSQL, Power BI & Commercial Modeling',
    },
  ] as JourneyItem[],
};

export const SKILLS = {
  label: 'Toolkit',
  titleLines: ['EVERYTHING', 'IN ORBIT.'] as const,
  items: [
    'SQL',
    'Python',
    'Power BI',
    'DAX',
    'Power Query',
    'PostgreSQL',
    'MySQL',
    'Pandas',
    'NumPy',
    'scikit-learn',
    'Excel',
    'Data Modeling',
    'Cohort Analysis',
    'Churn Audit',
    'Funnel BI',
    'Pyodide',
  ],
};

export const AWARDS = {
  label: 'Proof',
  counters: [
    { num: '761K', suffix: '+', label: 'Events Modeled', sub: '7-Table E-Commerce BI' },
    { num: '100K', suffix: '+', label: 'Users Audited', sub: 'SaaS Funnel & Churn' },
    { num: '138K', suffix: '+', label: 'Rows Verified', sub: 'InsightQ Python Checks' },
    { num: '4', suffix: '★', label: 'Case Studies', sub: 'Prodigy InfoTech LOR' },
  ] as AwardCounter[],
  certifications: [
    {
      title: 'Data Analytics Professional Certificate',
      issuer: 'Google',
      year: 'CERTIFIED',
    },
    {
      title: 'Deloitte Australia Data Analytics Simulation',
      issuer: 'Forage',
      year: 'JOB SIM',
    },
    {
      title: 'Certified Ethical Hacker (CEH)',
      issuer: 'EC-Council',
      year: 'SECURITY',
    },
    {
      title: 'Tata Group GenAI Data Analytics Simulation',
      issuer: 'Forage',
      year: 'JOB SIM',
    },
    {
      title: 'Letter of Recommendation — Top Performance',
      issuer: 'Prodigy InfoTech',
      year: '2025',
    },
    {
      title: 'BCA Cybersecurity Honours (8.47 / 10)',
      issuer: 'Jain University',
      year: '2023–2026',
    },
  ] as CertItem[],
};

export const CONTACT = {
  label: 'Contact',
  headlineLines: ["LET'S", 'TALK'] as const,
  links: [
    { label: 'GitHub', url: PERSON.github, cursor: 'Open' },
    { label: 'LinkedIn', url: PERSON.linkedin, cursor: 'Open' },
    { label: 'Résumé', url: PERSON.resume, cursor: 'PDF', download: true },
  ],
};
