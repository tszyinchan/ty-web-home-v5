import { BackgroundEntry, ProjectStory } from './core/models/site.models';

export const SITE_URL = 'https://tychan.net';

export const APP_CONFIG = {
  appName: 'TY Chan | Systems, Automation & Validation',
  ownerName: 'TY Chan',
  subtitle: 'Systems, Automation & Validation',
  bannerQuote: 'Open for thoughtful work',
  version: {
    major: 6,
    minor: 0,
    patch: 1,
  },
  versionDate: '2026-12-24',
  contentLastUpdated: '2026-12-23',
};

export const SEO_DEFAULTS = {
  title: 'TY Chan | Systems, Automation & Validation',
  description:
    'TY Chan: internal software, workflow automation, and quality validation. Hospital clinical systems, enterprise RPA testing, and standalone Angular/Supabase builds.',
  ogImage: `${SITE_URL}/og-image.png`,
  person: {
    name: 'TY Chan',
    alternateName: ['Jack Chan', 'Tsz Yin Chan'],
    jobTitle: 'RPA QA Tester',
    worksFor: 'KPMG Canada',
    knowsAbout: [
      'RPA',
      'Blue Prism',
      'ServiceNow',
      'UAT',
      'Regression Testing',
      'Azure',
      'SQL',
      'PowerShell',
      'VB .NET',
      'Angular',
      'Supabase',
      'Test Automation',
      'Workflow Validation',
    ],
  },
};

export const HOME_COPY = {
  heading: 'Welcome',
  paragraphs: [
    'I work on internal software, workflow automation, and quality validation. Most of the work involves understanding how an existing process actually behaves, finding where it silently breaks, and turning that into tools, checks, or documentation that hold up in production.',
    'My background spans hospital clinical systems, enterprise RPA testing, and standalone full-stack builds. Across those environments the habit stays the same: map the real workflow, surface hidden failure modes, automate repetitive risk, and verify the output.',
  ],
  quickIndexSlugs: ['schema-sync', 'bcma-override', 'allergy-data'],
};

export const ABOUT_COPY = [
  'I have a Computer Science degree from City University of Hong Kong and started out in IT support, large-scale migrations, and small automation scripting.',
  "From there I moved into hospital systems programming at St. Teresa's Hospital, building internal clinical tools, resolving API defects, automating pharmacy downtime synchronization, and running UAT releases. Today I work on enterprise RPA quality validation at KPMG Canada.",
  'Outside of work I maintain a standalone Angular and Supabase platform and document technical findings on this blog.',
];

export const BACKGROUND_ITEMS: BackgroundEntry[] = [
  {
    roman: '(i)',
    organization: 'KPMG Canada',
    role: 'RPA QA Tester',
    focus:
      'Test planning, edge-case validation, data-migration verification, and UAT across multi-system RPA workflows.',
  },
  {
    roman: '(ii)',
    organization: "St. Teresa's Hospital",
    role: 'Programmer',
    focus:
      'Clinical internal tools, schema-sync automation, API debugging, barcode override tracking, and regression checks.',
  },
  {
    roman: '(iii)',
    organization: 'Multisoft Limited',
    role: 'System Engineer Intern',
    focus:
      'PC migrations, backups, IT operations, deployment guides, and Java FTP permission automation.',
  },
];

export const CASE_STUDIES: Record<string, ProjectStory> = {
  'schema-sync': {
    roman: '(i)',
    slug: 'schema-sync',
    title: 'Schema Synchronization Automation',
    area: 'VB .NET, SQL',
    summary:
      'Scheduled tool that detects schema drift and keeps a pharmacy backup database aligned with the central environment.',
    body: [
      'Backup servers fail quietly when their database structure drifts behind the main system. In a local pharmacy environment, that mismatch would leave staff on an older interface during an outage, right when continuity mattered most.',
      'I built a VB .NET console application to compare schema metadata between central and local SQL servers, generate the required update statements, and synchronize selected data during low-risk scheduled windows.',
      'Delivery included failure-scenario testing and post-sync checks rather than treating a completed script run as sufficient proof.',
    ],
    takeaway:
      'A scheduled job is only dependable once you have checked what happens when it fails.',
  },

  'bcma-override': {
    roman: '(ii)',
    slug: 'bcma-override',
    title: 'Barcode Override Verification & Audit Trail',
    area: 'Android, Java, Clinical',
    summary:
      'Added structured override reasons, dual-staff badge confirmation, and logging that exposed print-quality bottlenecks.',
    body: [
      'In a bedside barcode scanning app, staff could bypass scanning with a security code whenever a label failed to read. Without structured tracking, there was no way to separate workflow friction from process misuse.',
      'I implemented a mandatory reason prompt, a second senior-staff badge/NFC confirmation step, and backend audit logging for every override event.',
      'Once the records were analyzed, a large share of overrides traced back to worn-out printers producing poor barcodes. The change gave management concrete evidence to address the underlying hardware issue.',
    ],
    takeaway: 'Good instrumentation turns recurring workarounds into solvable root causes.',
  },

  'allergy-data': {
    roman: '(iii)',
    slug: 'allergy-data',
    title: 'Allergy Data Performance & API Fix',
    area: 'API, VB .NET, DLL',
    summary:
      'Cut a slow clinical lookup by rendering direct text via a shared DLL and resolved an API endpoint blind spot on deletions.',
    body: [
      'Loading external allergy screens took up to a minute in daily clinical workflows, and certain deletion updates were not reflected in the local view.',
      'I replaced the slow screen path with an in-app display that retrieved text data directly, included hospital-specific food allergy records, and packaged the shared logic as a reusable DLL for both pharmacy and doctor systems.',
      'Tracing the update issue revealed that the original endpoint only returned active records and omitted deletions. Updating the retrieval approach and running regression checks restored both accuracy and speed.',
    ],
    takeaway: 'Performance makes a workflow usable; verifying what an API omits makes it reliable.',
  },

  'qa-edge-cases': {
    roman: '(iv)',
    slug: 'qa-edge-cases',
    title: 'Enterprise Automation Validation & Edge Cases',
    area: 'RPA QA, SQL, API',
    summary:
      'Structured testing across multi-system workflows where partial APIs, formatting quirks, and exception paths hide real defects.',
    body: [
      'Automated workflows tend to fail at the boundaries: mismatched metadata between API and SQL sources, hidden spreadsheet references altering copied values, or inconsistent responses between a web UI and its API.',
      'Across enterprise RPA and data-migration testing, I focus on defining test frameworks early, comparing source-to-target integrity (row counts, distinct records, sampling), and checking exception paths such as retry limits, config failures, and permission boundaries.',
      'Where documentation is incomplete, I rebuild step-level mappings and walkthroughs so SMEs and developers sign off on the same expected behavior.',
    ],
    takeaway: 'Automated output needs boundary checks, not just a green completion status.',
  },

  'copilot-workflow': {
    roman: '(v)',
    slug: 'copilot-workflow',
    title: 'AI-Assisted Test Scenario Design',
    area: 'Copilot, Test design',
    summary:
      'Used Copilot to broaden reconciliation scenarios and draft repetitive test-plan scaffolding while keeping final review human.',
    body: [
      'A generic file-reconciliation workflow required coverage across ID remapping, whitespace, case rules, leading zeros, thousand separators, currency symbols, and date formats.',
      'I used Copilot to explore roughly 70 to 100 candidate scenarios and to generate repeatable multi-table test-plan structures, then filtered and reorganized the output against real workflow constraints.',
      'AI sped up breadth and drafting; relevance, edge-case accuracy, and sign-off remained human responsibilities.',
    ],
    takeaway: 'Use AI to widen the draft, then apply engineering judgment to what stays.',
  },

  'personal-admin-platform': {
    roman: '(vi)',
    slug: 'personal-admin-platform',
    title: 'Personal Full-Stack Admin Platform',
    area: 'Angular, Supabase, PWA',
    summary:
      'Solo-maintained operational platform serving multiple hostname surfaces with RLS, realtime messaging, and web push.',
    body: [
      'Managing personal content, time logs, and messaging across separate tools created unnecessary friction. I built a single standalone Angular application on Supabase to consolidate them.',
      'One build serves multiple hostname-specific surfaces using Postgres row-level security, realtime subscriptions, and web push. Keeping the architecture thin and maintainable by one developer drives every decision.',
    ],
    takeaway: 'A system you depend on every week exposes design flaws faster than any prototype.',
  },

  'ftp-permission-automation': {
    roman: '(vii)',
    slug: 'ftp-permission-automation',
    title: 'FTP Permission Automation',
    area: 'Java, Access control',
    summary:
      'Replaced error-prone manual FTP folder and permission commands with a repeatable utility verified via dummy accounts.',
    body: [
      'Manual command entry for FTP folder and permission setup made routine changes slow and vulnerable to typos and misconfigured access rules.',
      'I built a small Java utility to standardize inputs into structured setup steps, then validated resulting permissions using dummy accounts before handing it over.',
    ],
    takeaway: 'Automate repetitive setup, then verify the access rules it actually produces.',
  },
};

export function getProjectList(): ProjectStory[] {
  return Object.values(CASE_STUDIES);
}

export const UI_COPY = {
  nav: {
    home: 'Home',
    projects: 'Projects',
    blog: 'Blog',
    about: 'About',
    sitemap: 'Site Map',
  },

  home: {
    quickIndexTitle: 'Quick Index',
  },

  projects: {
    title: 'Projects',
    description:
      'Write-ups covering system design decisions, debugging investigations, automation tools, and verification approaches across hospital, enterprise, and independent work.',
  },

  caseStudy: {
    backBtn: 'Back to Projects',
    notFoundTitle: 'Project Not Found',
    notFoundDesc: 'The project you are looking for does not exist or has been removed.',
    returnBtn: 'Return to Projects',
  },

  blog: {
    title: 'Blog',
    description:
      'Articles on workflow automation, quality validation, software reliability, and practical systems work.',
    loadingList: 'Loading posts...',
    loadingPost: 'Loading post...',
    emptyTitle: 'No posts published yet',
    emptyDesc: 'Check back soon for new articles.',
    errorTitle: 'Unable to load posts',
    postErrorTitle: 'Unable to load post',
    backBtn: 'Back to Blog',
    publishedLabel: 'Published',
    updatedLabel: 'Updated',
    notFoundTitle: 'Post Not Found',
    notFoundDesc: 'The blog post you are looking for does not exist or is no longer available.',
    returnToBlogBtn: 'Return to Blog',
  },

  about: {
    title: 'About',
    description:
      'Background across IT operations, hospital systems programming, enterprise RPA quality validation, and standalone web builds.',
    backgroundTitle: 'Background',
  },

  sitemap: {
    title: 'Site Map',
    description: 'Overview of all pages and project write-ups on tychan.net.',
  },
};
