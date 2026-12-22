export const SITE_URL = 'https://tychan.net';
export const OWNER_NAME = 'TY Chan';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const BLOG_LIST_TITLE = `Blog | ${OWNER_NAME}`;
export const BLOG_LIST_DESCRIPTION =
  'Notes on workflow automation, quality validation, software reliability, and practical systems work.';

// Public read-only anon configuration (mirrors src/environments/environment.ts).
// Optional Cloudflare Pages env overrides: SUPABASE_URL, SUPABASE_ANON_KEY.
const DEFAULT_SUPABASE_URL = 'https://hqaxwodbhaohwyunbzxg.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxYXh3b2RiaGFvaHd5dW5ienhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIwODQxMzMsImV4cCI6MjA2NzY2MDEzM30.tHpPqpsFvWqfZ4XipU7OafjFS_gHOX81AzcDDGVrV_8';

export const BLOG_VIEW_NAME = 'tyapp_blog_post_public';
export const BLOG_SELECT_COLUMNS = 'slug,title,summary,body,tags,published_at,updated_at';

export const STATIC_SITEMAP_URLS: ReadonlyArray<{
  path: string;
  changefreq: string;
  priority: string;
}> = [
  { path: '/', changefreq: 'monthly', priority: '1.0' },
  { path: '/case/schema-sync', changefreq: 'yearly', priority: '0.8' },
  { path: '/case/allergy-data', changefreq: 'yearly', priority: '0.8' },
  { path: '/case/copilot-workflow', changefreq: 'yearly', priority: '0.8' },
  { path: '/case/personal-admin-platform', changefreq: 'yearly', priority: '0.8' },
  { path: '/case/ftp-permission-automation', changefreq: 'yearly', priority: '0.8' },
];

export interface Env {
  ASSETS: {
    fetch(input: Request | URL | string): Promise<Response>;
  };
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
}

export interface EdgeBlogPost {
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  tags: string[] | null;
  published_at: string;
  updated_at: string;
}

function getSupabaseConfig(env: Env): { url: string; key: string } {
  return {
    url: (env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, ''),
    key: env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY,
  };
}

export async function fetchPublishedPosts(
  env: Env,
): Promise<{ ok: true; posts: EdgeBlogPost[] } | { ok: false }> {
  const { url, key } = getSupabaseConfig(env);
  const endpoint =
    `${url}/rest/v1/${BLOG_VIEW_NAME}` +
    `?select=${encodeURIComponent(BLOG_SELECT_COLUMNS)}` +
    `&order=published_at.desc`;

  try {
    const response = await fetch(endpoint, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return { ok: false };
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      return { ok: false };
    }

    return { ok: true, posts: data as EdgeBlogPost[] };
  } catch {
    return { ok: false };
  }
}

export async function fetchPublishedPostBySlug(
  env: Env,
  slug: string,
): Promise<
  | { status: 'ok'; post: EdgeBlogPost }
  | { status: 'not_found' }
  | { status: 'error' }
> {
  const trimmed = slug.trim();
  if (!trimmed) {
    return { status: 'not_found' };
  }

  const { url, key } = getSupabaseConfig(env);
  const endpoint =
    `${url}/rest/v1/${BLOG_VIEW_NAME}` +
    `?select=${encodeURIComponent(BLOG_SELECT_COLUMNS)}` +
    `&slug=eq.${encodeURIComponent(trimmed)}` +
    `&limit=1`;

  try {
    const response = await fetch(endpoint, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return { status: 'error' };
    }

    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      return { status: 'not_found' };
    }

    return { status: 'ok', post: data[0] as EdgeBlogPost };
  } catch {
    return { status: 'error' };
  }
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function escapeXml(value: string): string {
  return escapeHtml(value);
}

export interface EdgeSeoMeta {
  title: string;
  description: string;
  robots: string;
  canonicalUrl?: string;
  ogType: 'website' | 'article';
  ogUrl: string;
  articlePublishedTime?: string;
  articleModifiedTime?: string;
}

export function buildMetaHtml(meta: EdgeSeoMeta): string {
  const tags: string[] = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
    `<meta property="og:type" content="${escapeHtml(meta.ogType)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.ogUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}" />`,
  ];

  if (meta.canonicalUrl) {
    tags.push(`<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`);
  }

  if (meta.ogType === 'article' && meta.articlePublishedTime) {
    tags.push(
      `<meta property="article:published_time" content="${escapeHtml(meta.articlePublishedTime)}" />`,
    );
  }

  if (meta.ogType === 'article' && meta.articleModifiedTime) {
    tags.push(
      `<meta property="article:modified_time" content="${escapeHtml(meta.articleModifiedTime)}" />`,
    );
  }

  return tags.join('\n');
}

const REMOVED_HEAD_SELECTORS = [
  'title',
  'meta[name="description"]',
  'meta[name="robots"]',
  'link[rel="canonical"]',
  'meta[property="og:type"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[property="og:url"]',
  'meta[property="og:image"]',
  'meta[property="article:published_time"]',
  'meta[property="article:modified_time"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]',
  'meta[name="twitter:image"]',
];

export async function renderCsrShellWithMeta(
  env: Env,
  requestUrl: string,
  meta: EdgeSeoMeta,
  fallbackAppRootHtml: string,
  status: number,
  cacheControl: string,
): Promise<Response> {
  const assetUrl = new URL('/index.csr.html', requestUrl);
  const templateResponse = await env.ASSETS.fetch(assetUrl);

  if (!templateResponse.ok) {
    return new Response(fallbackAppRootHtml, {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': cacheControl,
      },
    });
  }

  let html = await templateResponse.text();

  // Prefer Cloudflare HTMLRewriter when available (production Workers/Pages runtime).
  if (typeof HTMLRewriter !== 'undefined') {
    let rewriter = new HTMLRewriter();
    for (const selector of REMOVED_HEAD_SELECTORS) {
      rewriter = rewriter.on(selector, {
        element(el) {
          el.remove();
        },
      });
    }

    rewriter = rewriter
      .on('head', {
        element(el) {
          el.append(buildMetaHtml(meta), { html: true });
        },
      })
      .on('app-root', {
        element(el) {
          el.setInnerContent(fallbackAppRootHtml, { html: true });
        },
      });

    const rewritten = rewriter.transform(
      new Response(html, {
        status,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': cacheControl,
        },
      }),
    );

    return rewritten;
  }

  // Fallback replacement if ever executed outside Cloudflare Workers runtime.
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  html = html.replace('</head>', `${buildMetaHtml(meta)}\n</head>`);
  html = html.replace('<app-root></app-root>', `<app-root>${fallbackAppRootHtml}</app-root>`);

  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': cacheControl,
    },
  });
}

export function formatUtcDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function toSitemapLastmod(isoDate: string): string | null {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}
