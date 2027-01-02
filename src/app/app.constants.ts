import { BuildItem, ProjectStory } from './core/models/site.models';

export const SITE_URL = 'https://tychan.net';
export const TIME_APP_URL = 'https://time.tychan.net';
export const LOADING_SKELETON_DELAY_MS = 180;

export const APP_CONFIG = {
  appName: 'TY Chan',
  ownerName: 'TY Chan',
  version: {
    major: 6,
    minor: 5,
    patch: 7,
  },
  versionDate: '2027-01-02',
  contentLastUpdated: '2026-12-31',
};

export const SEO_DEFAULTS = {
  title: 'TY Chan',
  description:
    'Web apps built and maintained by TY Chan (including LiveStrap and Jaxfr), plus write-ups on real bugs, clinical systems, and automation work.',
  ogImage: `${SITE_URL}/og-image.png`,
  ogImageAlt: 'TY Chan (tychan.net) illustrated IT back-room scene',
  person: {
    name: 'TY Chan',
    alternateName: ['Jack Chan', 'Tsz Yin Chan'],
    worksFor: 'KPMG Canada',
    knowsAbout: [
      'TypeScript',
      'Angular',
      'Supabase',
      'Cloudflare Workers',
      'SQL',
      'API Integration',
      'AI-Assisted Development',
      'Workflow Automation',
      'VB .NET',
      'PowerShell',
      'Blue Prism',
      'ServiceNow',
      'Azure',
      'OBS',
    ],
  },
};

export const SITE_APPS: ReadonlyArray<BuildItem> = [
  {
    name: 'LiveStrap',
    url: 'https://livestrap.tychan.net',
    description:
      'Browser-based character generator for OBS. Arrange lower thirds, subtitles, clock, logo, breaking news, ticker, weather, and finance layers in the web Panel (Preview + Take, or Direct mode), then paste one transparent Browser Source URL into OBS. Built with Angular, Supabase, and Cloudflare Workers, with four languages and guest limits enforced in Postgres.',
  },
  {
    name: 'Jaxfr',
    url: 'https://jaxfr.tychan.net',
    description:
      "Personal web platform I use daily. Covers this site's blog and settings, plus document signing, chat with push notifications, AI chat, work and workout logs, expense tracking, and file link management. Built with Angular and Supabase and maintained across 100+ releases.",
  },
  {
    name: 'FileLink',
    url: 'https://filelink.tychan.net',
    description:
      'PIN-protected portal for browsing shared file links in folders. Devices unlock with a numeric PIN and lock after repeated wrong attempts. Supports folder navigation, sorting, and item detail pages.',
  },
];

export const ABOUT_COPY = [
  "I'm based in Canada. I build and maintain practical web apps I actually use, and write down bugs, trade-offs, and fixes worth remembering.",
  'AI coding tools write a lot of the code. I handle the part that keeps them usable: deciding what needs to exist, setting the rules and limits, tracking down what breaks, and shipping updates over time.',
];

export const CASE_STUDIES: Record<string, ProjectStory> = {
  'allergy-screen': {
    roman: '(i)',
    slug: 'allergy-screen',
    title: "The Slow Allergy Screen Wasn't an API Problem",
    summary:
      'Replaced a slow external allergy screen with an in-app UI over the fast underlying API, packaged as a shared DLL.',
    sections: [
      {
        paragraphs: [
          "Opening a patient's allergy record took up to a minute during daily clinical work. The delay came from the external government UI, not the API behind it.",
          'We built a lightweight allergy view inside the hospital app that pulled text data straight from the API and added hospital-specific food allergy records that the external screen left out. Staff could still click through to the original screen when needed.',
          'I packaged the display logic as a shared DLL so the pharmacy and doctor systems both used the same component.',
        ],
      },
    ],
  },

  'allergy-sync-bug': {
    roman: '(ii)',
    slug: 'allergy-sync-bug',
    title: "New Allergies Synced. Deleted Ones Didn't.",
    summary:
      'Tracked down a silent sync bug caused by an API endpoint that only returned active records.',
    sections: [
      {
        paragraphs: [
          'Additions appeared in our local allergy view normally. Deletions stayed on the screen.',
          'Tracing the API calls showed that the endpoint we were calling only returned active records, so removals never showed up in the response.',
          'Switching to the right endpoint and running regression checks fixed the sync mismatch.',
        ],
      },
    ],
  },

  'bcma-override': {
    roman: '(iii)',
    slug: 'bcma-override',
    title: 'Turning Unlogged Barcode Overrides Into Data',
    summary:
      'Added a mandatory reason prompt, logging, and second-staff confirmation so leadership could review six months of override data.',
    sections: [
      {
        paragraphs: [
          'When a barcode would not scan in the bedside handheld app, staff had a security code to bypass the step. There was no structured record of how often it happened or why.',
          'Hospital leadership asked IT to capture the reason. We added a mandatory prompt in the Android Java app, a backend table to store the audit trail, and a second-staff badge/NFC confirmation step so each bypass stayed traceable.',
          'About six months later, we pulled the statistics and reported back to leadership.',
        ],
      },
    ],
  },

  'schema-sync': {
    roman: '(iv)',
    slug: 'schema-sync',
    title: 'The Backup Database That Fell Behind',
    summary:
      'Daily scheduled console app that compares central and local schemas so a pharmacy backup stays usable during outages.',
    sections: [
      {
        paragraphs: [
          'The pharmacy kept a local backup SQL server for central server outages. Its schema had drifted behind the central server, so during a failover the newer pharmacy client could not run properly against it.',
          'I wrote a VB .NET console app that reads schema metadata from both servers, generates SQL scripts for missing columns or changed definitions, and syncs selected data. It runs on a daily off-peak schedule.',
          'Before leaving it running, I simulated failure scenarios and checked the database state after each sync to confirm the backup would actually work during an outage.',
        ],
      },
    ],
  },

  'qa-edge-cases': {
    roman: '(v)',
    slug: 'qa-edge-cases',
    title: 'When the UI, API, and Spreadsheet Disagree',
    summary:
      'Four recurring failure patterns from multi-system enterprise automation: mismatched APIs, hidden Excel links, formatting drift, and tight deadlines.',
    sections: [
      {
        heading: 'UI vs. API',
        paragraphs: [
          'On one endpoint security workflow, the web UI and the API returned different results for active devices, and macOS devices did not consistently return a tagging target. The team eventually moved macOS out of scope after checking the gap.',
        ],
      },
      {
        heading: 'Hidden Excel references',
        paragraphs: [
          'In a scheduled report workflow, copying dynamic formulas pulled in a hidden worksheet reference that quietly wrote full file paths into the output. The fix was switching to values, formatting, and styles only.',
        ],
      },
      {
        heading: 'Comparison edge cases',
        paragraphs: [
          'Data comparisons rarely broke on obvious mismatches. They broke on casing, stray spaces or tabs, leading zeros, thousand separators, date formats, currency symbols, and checkboxes. On a large reconciliation design, I used Copilot to expand the candidate list to roughly 70 to 100 cases, then filtered down to the ones worth testing.',
        ],
      },
      {
        heading: 'Tight cutoffs and paused work',
        paragraphs: [
          'On a compliance workflow with one week before a semi-annual cutoff, fixes and verification ran almost in parallel so error emails and exception paths could be checked in time. Other workflows with full test scenarios finished were later put on hold after team changes.',
        ],
      },
    ],
  },

  'early-it': {
    roman: '(vi)',
    slug: 'early-it',
    title: '120+ PCs and a Safer FTP Tool',
    summary:
      'Interleaving work during a 120+ user PC migration and replacing manual FTP permission commands with a small Java tool.',
    sections: [
      {
        heading: 'PC migration',
        paragraphs: [
          'During a 120+ user PC migration at Multisoft Limited, waiting on file transfers created dead time. Interleaving copy jobs with software installs on other machines and using a shared checklist kept the rollout moving without skipped steps.',
        ],
      },
      {
        heading: 'FTP permission tool',
        paragraphs: [
          'Setting up FTP folders and Linux/Unix permissions by hand was slow and easy to mistype. I wrote a small Java utility to take simple inputs and run the setup automatically, then checked the resulting permissions with dummy accounts before handing it over.',
        ],
      },
    ],
  },
};

export function getProjectList(): ProjectStory[] {
  return Object.values(CASE_STUDIES);
}

export const UI_COPY = {
  nav: {
    home: 'Home',
    apps: 'My Apps',
    work: 'Past Work',
    blog: 'Blog',
    contact: 'Contact',
    sitemap: 'Site Map',
  },

  apps: {
    title: 'My Apps',
    description: 'Web apps built and maintained by TY Chan: LiveStrap, Jaxfr, and FileLink.',
  },

  work: {
    title: 'Past Work',
    description: 'Write-ups on real bugs, clinical systems, and enterprise automation.',
  },

  contact: {
    title: 'Contact',
    description: 'Email, LinkedIn, GitHub, and resume links for TY Chan.',
    loadingLinks: 'Loading contact links...',
    emptyDesc: 'No contact links configured right now.',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
  },

  caseStudy: {
    backBtn: 'Back to Past Work',
    notFoundTitle: 'Write-up Not Found',
    notFoundDesc: 'The write-up you are looking for does not exist or has been removed.',
    returnBtn: 'Return to Past Work',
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

  sitemap: {
    title: 'Site Map',
    description: 'Overview of all pages and write-ups on tychan.net.',
  },
};
