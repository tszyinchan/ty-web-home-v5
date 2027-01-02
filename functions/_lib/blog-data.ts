import { APP_CONFIG, CASE_STUDIES, SEO_DEFAULTS, SITE_URL, UI_COPY } from '../../src/app/app.constants';
import {
  BLOG_POST_PUBLIC_COLUMNS,
  BLOG_POST_PUBLIC_VIEW,
} from '../../src/app/core/models/blog.models';

export { SITE_URL };
export const OWNER_NAME = APP_CONFIG.ownerName;
export const CONTENT_LAST_UPDATED = APP_CONFIG.contentLastUpdated;
export const OG_IMAGE_URL = SEO_DEFAULTS.ogImage;
export const OG_IMAGE_ALT = SEO_DEFAULTS.ogImageAlt;
export const BLOG_LIST_TITLE = `${UI_COPY.blog.title} | ${OWNER_NAME}`;
export const BLOG_LIST_DESCRIPTION = UI_COPY.blog.description;

const FETCH_TIMEOUT_MS = 8000;
const SAFE_FALLBACK_URL = /^(?:https?:\/\/|mailto:|\/(?![/\\])|#)/i;

export const BLOG_VIEW_NAME = BLOG_POST_PUBLIC_VIEW;
export const BLOG_SELECT_COLUMNS = BLOG_POST_PUBLIC_COLUMNS.replaceAll(' ', '');

export const STATIC_SITEMAP_URLS: ReadonlyArray<{
  path: string;
  changefreq: string;
  priority: string;
}> = [
  { path: '/', changefreq: 'monthly', priority: '1.0' },
  { path: '/apps', changefreq: 'monthly', priority: '0.8' },
  { path: '/work', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.5' },
  { path: '/sitemap', changefreq: 'monthly', priority: '0.4' },
  ...Object.keys(CASE_STUDIES).map((slug) => ({
    path: `/case/${slug}`,
    changefreq: 'yearly',
    priority: '0.8',
  })),
];

export interface Env {
  ASSETS: {
    fetch(input: Request | URL | string): Promise<Response>;
  };
  SUPABASE_URL?: string;
  SUPABASE_KEY?: string;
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

function getSupabaseConfig(env: Env): { url: string; key: string } | null {
  const url = env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key = env.SUPABASE_KEY?.trim();

  if (!url || !key) {
    console.warn('Missing SUPABASE_URL or SUPABASE_KEY in Cloudflare Pages Functions env.');
    return null;
  }

  return { url, key };
}

function buildSupabaseHeaders(key: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: key,
    Accept: 'application/json',
  };

  // Legacy anon JWTs use Authorization: Bearer; newer sb_publishable_* keys must only go in apikey.
  if (!key.startsWith('sb_')) {
    headers['Authorization'] = `Bearer ${key}`;
  }

  return headers;
}

async function fetchWithTimeout(endpoint: string, headers: Record<string, string>): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(endpoint, { headers, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPublishedPosts(
  env: Env,
): Promise<{ ok: true; posts: EdgeBlogPost[] } | { ok: false }> {
  const config = getSupabaseConfig(env);
  if (!config) {
    return { ok: false };
  }

  const endpoint =
    `${config.url}/rest/v1/${BLOG_VIEW_NAME}` +
    `?select=${encodeURIComponent(BLOG_SELECT_COLUMNS)}` +
    `&order=published_at.desc`;

  try {
    const response = await fetchWithTimeout(endpoint, buildSupabaseHeaders(config.key));

    if (!response.ok) {
      console.warn(`Supabase blog list query failed with HTTP ${response.status}.`);
      return { ok: false };
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      console.warn('Supabase blog list query returned a non-array response.');
      return { ok: false };
    }

    return { ok: true, posts: data as EdgeBlogPost[] };
  } catch (error) {
    console.warn('Supabase blog list query threw an error.', error);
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

  const config = getSupabaseConfig(env);
  if (!config) {
    return { status: 'error' };
  }

  const endpoint =
    `${config.url}/rest/v1/${BLOG_VIEW_NAME}` +
    `?select=${encodeURIComponent(BLOG_SELECT_COLUMNS)}` +
    `&slug=eq.${encodeURIComponent(trimmed)}` +
    `&limit=1`;

  try {
    const response = await fetchWithTimeout(endpoint, buildSupabaseHeaders(config.key));

    if (!response.ok) {
      console.warn(`Supabase blog post query failed with HTTP ${response.status}.`);
      return { status: 'error' };
    }

    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      return { status: 'not_found' };
    }

    return { status: 'ok', post: data[0] as EdgeBlogPost };
  } catch (error) {
    console.warn('Supabase blog post query threw an error.', error);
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
  jsonLd?: Record<string, unknown>;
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
    `<meta property="og:image:alt" content="${escapeHtml(OG_IMAGE_ALT)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(OG_IMAGE_ALT)}" />`,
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

  if (meta.jsonLd) {
    const safeJson = JSON.stringify(meta.jsonLd).replaceAll('<', '\\u003c');
    tags.push(`<script type="application/ld+json" data-schema="blog-post">${safeJson}</script>`);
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
  'meta[property="og:image:alt"]',
  'meta[property="article:published_time"]',
  'meta[property="article:modified_time"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]',
  'meta[name="twitter:image"]',
  'meta[name="twitter:image:alt"]',
  'script[type="application/ld+json"][data-schema="blog-post"]',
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
    const minimalDoc =
      `<!doctype html><html lang="en"><head><meta charset="utf-8" />` +
      `<meta name="viewport" content="width=device-width, initial-scale=1" />` +
      `${buildMetaHtml(meta)}</head><body>${fallbackAppRootHtml}</body></html>`;
    return new Response(minimalDoc, {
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
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toSitemapLastmod(isoDate: string): string | null {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

function renderInlineFallback(text: string): string {
  const tokenPattern = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let result = '';
  let lastIndex = 0;

  for (const match of text.matchAll(tokenPattern)) {
    const start = match.index ?? 0;
    result += escapeHtml(text.slice(lastIndex, start));

    if (match[1] !== undefined) {
      result += `<code>${escapeHtml(match[1])}</code>`;
    } else if (match[2] !== undefined && match[3] !== undefined) {
      if (SAFE_FALLBACK_URL.test(match[3])) {
        result += `<a href="${escapeHtml(match[3])}">${escapeHtml(match[2])}</a>`;
      } else {
        result += escapeHtml(match[2]);
      }
    } else if (match[4] !== undefined) {
      result += `<strong>${escapeHtml(match[4])}</strong>`;
    } else if (match[5] !== undefined) {
      result += `<em>${escapeHtml(match[5])}</em>`;
    }

    lastIndex = start + match[0].length;
  }

  result += escapeHtml(text.slice(lastIndex));
  return result;
}

/**
 * Dependency-free, HTML-escaped Markdown fallback for non-JS crawlers on edge routes.
 * Full sanitized Markdown rendering still happens in Angular via MarkdownService.
 */
export function renderMarkdownFallbackHtml(markdown: string): string {
  const lines = markdown.replaceAll('\r\n', '\n').replaceAll('\r', '\n').split('\n');
  const html: string[] = [];
  let paragraph: string[] = [];
  let listTag: 'ul' | 'ol' | null = null;
  let codeLines: string[] | null = null;

  const flushParagraph = (): void => {
    if (paragraph.length > 0) {
      html.push(`<p>${renderInlineFallback(paragraph.join(' '))}</p>`);
      paragraph = [];
    }
  };

  const closeList = (): void => {
    if (listTag) {
      html.push(`</${listTag}>`);
      listTag = null;
    }
  };

  for (const line of lines) {
    if (codeLines !== null) {
      if (/^```/.test(line.trim())) {
        html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        codeLines = null;
      } else {
        codeLines.push(line);
      }
      continue;
    }

    if (/^```/.test(line.trim())) {
      flushParagraph();
      closeList();
      codeLines = [];
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      flushParagraph();
      closeList();
      const depth = Math.min(Math.max(headingMatch[1].length, 2), 6);
      html.push(`<h${depth}>${renderInlineFallback(headingMatch[2])}</h${depth}>`);
      continue;
    }

    const ulMatch = /^[-*]\s+(.+)$/.exec(trimmed);
    if (ulMatch) {
      flushParagraph();
      if (listTag !== 'ul') {
        closeList();
        html.push('<ul>');
        listTag = 'ul';
      }
      html.push(`<li>${renderInlineFallback(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = /^\d+\.\s+(.+)$/.exec(trimmed);
    if (olMatch) {
      flushParagraph();
      if (listTag !== 'ol') {
        closeList();
        html.push('<ol>');
        listTag = 'ol';
      }
      html.push(`<li>${renderInlineFallback(olMatch[1])}</li>`);
      continue;
    }

    closeList();
    paragraph.push(trimmed);
  }

  if (codeLines !== null) {
    html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  }
  flushParagraph();
  closeList();

  return html.join('');
}
