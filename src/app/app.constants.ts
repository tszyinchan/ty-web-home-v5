import { ProjectStory } from './core/models/site.models';

export const SITE_URL = 'https://tychan.net';

export const APP_CONFIG = {
  appName: 'TY Chan | Software, Automation & QA',
  ownerName: 'TY Chan',
  subtitle: 'Software, automation & QA',
  version: {
    major: 6,
    minor: 1,
    patch: 1,
  },
  versionDate: '2026-12-24',
  contentLastUpdated: '2026-12-24',
};

export const SEO_DEFAULTS = {
  title: 'TY Chan | Software, Automation & QA',
  description:
    'TY Chan: software developer and QA tester based in Canada. Notes on clinical systems, enterprise RPA testing, and personal projects including LiveStrap.',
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
  heading: 'TY Chan',
  paragraphs: ['Software developer and QA tester based in Canada.'],
  quickIndexSlugs: ['allergy-screen', 'allergy-sync-bug', 'livestrap'],
};

export const ABOUT_COPY = [
  'I build practical tools and test software for a living.',
  "For work, that has meant hospital clinical systems at St. Teresa's Hospital, multi-client IT support at Multisoft Limited, and currently enterprise RPA QA at KPMG Canada.",
  'Outside of work, I maintain a personal toolbox for storing everyday data in a structured way, and I am building LiveStrap for OBS users who want manageable broadcast graphics without installing heavy software.',
];

export const CASE_STUDIES: Record<string, ProjectStory> = {
  'allergy-screen': {
    roman: '(i)',
    slug: 'allergy-screen',
    title: "The Slow Allergy Screen Wasn't an API Problem",
    area: 'VB .NET, API, DLL',
    summary:
      'Replaced a slow external allergy screen with an in-app UI over the fast underlying API, packaged as a shared DLL.',
    body: [
      "Opening a patient's allergy record took up to a minute during daily clinical work. The bottleneck turned out to be the government UI, not the API behind it.",
      'Since the API itself was fast, we rebuilt our own lightweight display inside the hospital app, pulling the text data directly and adding hospital-specific food allergy records that the external screen left out. Staff could still click through to the original government screen when needed.',
      'I packaged the display logic as a shared DLL so both the pharmacy and doctor systems could reuse it without maintaining two separate screens.',
    ],
  },

  'allergy-sync-bug': {
    roman: '(ii)',
    slug: 'allergy-sync-bug',
    title: "New Allergies Synced. Deleted Ones Didn't.",
    area: 'API, Debugging',
    summary:
      'Tracked down a silent sync bug caused by an API endpoint that only returned active records.',
    body: [
      'Additions showed up in our local allergy view fine. Deletions quietly stayed on the screen.',
      'Tracing the API calls showed why: the endpoint we were using only returned active records, so any removal looked like nothing had changed. Switching to the right endpoint and running regression checks fixed the mismatch.',
      'It was a good reminder that an API returning HTTP 200 and valid data can still be hiding half the story.',
    ],
  },

  'bcma-override': {
    roman: '(iii)',
    slug: 'bcma-override',
    title: 'Turning Unlogged Barcode Overrides Into Data',
    area: 'Android, Java, Clinical',
    summary:
      'Added a mandatory reason prompt, logging, and second-staff confirmation so leadership could review six months of override data.',
    body: [
      'When a barcode would not scan in a bedside handheld app, staff had a security code to skip the step. There was no structured record of how often it happened or why.',
      'Hospital leadership asked IT to make the reason mandatory and store it. We added a required prompt, backend logging, and a second-staff badge/NFC confirmation step so each bypass stayed traceable.',
      'Our job was making sure the app actually captured reliable records in daily use. After about six months, we pulled the stats and reported back to leadership.',
    ],
  },

  'schema-sync': {
    roman: '(iv)',
    slug: 'schema-sync',
    title: 'The Backup Database That Fell Behind',
    area: 'VB .NET, SQL',
    summary:
      'Daily scheduled console app that compares central and local schemas so a pharmacy backup stays usable during outages.',
    body: [
      'The pharmacy kept a local backup server for outages. The catch: its database schema had drifted behind the central server, so during a failover the newer client could not safely run against it.',
      'I wrote a VB .NET console app that compared schema metadata between the central and local SQL servers, generated scripts for missing columns or changed definitions, and synced selected data on a daily off-peak schedule.',
      'Before leaving it running, I tested failure scenarios and post-sync checks rather than treating a completed job run as proof it would survive a real outage.',
    ],
  },

  livestrap: {
    roman: '(v)',
    slug: 'livestrap',
    title: 'LiveStrap: Browser-Based OBS Graphics Without the Setup',
    area: 'Angular, Supabase, OBS',
    summary:
      'A lightweight OBS character generator with a control panel and transparent overlay route, spun out from a personal toolbox.',
    body: [
      'I wanted a light character generator for OBS: nothing heavy to install, no complicated setup, yet still easy to update live broadcast content like titles, tickers, breaking banners, logos, and subtitles. There did not seem to be much like it out there, so I built one.',
      'LiveStrap splits into a control panel and a stripped-down transparent overlay route for OBS, built with standalone Angular and Supabase. It is invite-only for now to keep database traffic manageable while it is still in development.',
      'It started as a module inside my personal structured-data toolbox and is now being spun out as its own standalone app.',
    ],
  },

  'qa-edge-cases': {
    roman: '(vi)',
    slug: 'qa-edge-cases',
    title: 'What Actually Breaks in Enterprise RPA Testing',
    area: 'RPA QA, SQL, Excel, API',
    summary:
      'Edge cases from multi-system automation testing, Excel formatting quirks, tight deadlines, and workflows put on hold.',
    body: [
      'Most bugs I run into are not in the happy path. They show up when a web UI and its API disagree, when a hidden Excel worksheet reference quietly writes a full file path into copied cells, or when leading zeros, whitespace, and date formats trip up a comparison.',
      'A lot of the testing work happens before pressing run: clarifying vague specs, verifying source-to-target data integrity (row counts, distinct records, spot checks), and checking exception paths like retries, missing configs, and bad inputs. On one compliance workflow with a single week before a semi-annual cutoff, fixes and QA had to run almost in parallel just to verify the error paths in time.',
      'Not every project makes it to production either. A couple of workflows I built full test scenarios for were later paused after team changes. For larger reconciliation designs, I have used Copilot to widen the draft list of candidate cases (around 70 to 100) before filtering them down by hand.',
    ],
  },

  'early-it': {
    roman: '(vii)',
    slug: 'early-it',
    title: 'Small Fixes From Early IT Support',
    area: 'IT Ops, Java, PowerShell',
    summary:
      'Notes from a 120+ PC migration and a small Java utility written to replace manual FTP permission commands.',
    body: [
      'During a 120+ user PC migration at Multisoft Limited, waiting on file transfers created dead time. Interleaving copy jobs with software installs and keeping a shared checklist kept the rollout moving without missing steps.',
      'On the same role, setting up FTP folders and permissions by hand was slow and easy to mistype, so I wrote a small Java utility to standardize the input and verified the resulting permissions with dummy accounts before handing it over.',
    ],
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
    quickIndexTitle: 'Selected Projects',
  },

  projects: {
    title: 'Projects',
    description:
      'Short write-ups on bugs, workarounds, and tools across hospital systems, enterprise automation, and side projects.',
  },

  caseStudy: {
    backBtn: 'Back to Projects',
    notFoundTitle: 'Project Not Found',
    notFoundDesc: 'The project you are looking for does not exist or has been removed.',
    returnBtn: 'Return to Projects',
  },

  blog: {
    title: 'Blog',
    description: 'Short notes on bugs, testing, and software I build or maintain.',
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
      'Software developer and QA tester based in Canada. Work across clinical systems, IT support, and enterprise RPA QA.',
  },

  sitemap: {
    title: 'Site Map',
    description: 'Overview of all pages and project write-ups on tychan.net.',
  },
};
