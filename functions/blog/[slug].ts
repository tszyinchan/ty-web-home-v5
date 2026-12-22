import {
  BLOG_LIST_DESCRIPTION,
  Env,
  OWNER_NAME,
  SITE_URL,
  escapeHtml,
  fetchPublishedPostBySlug,
  formatUtcDate,
  renderCsrShellWithMeta,
} from '../_lib/blog-data';

export const onRequestGet = async (context: {
  request: Request;
  env: Env;
  params: { slug?: string | string[] };
}): Promise<Response> => {
  const rawSlug = Array.isArray(context.params.slug)
    ? context.params.slug.join('/')
    : (context.params.slug ?? '');
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    slug = rawSlug;
  }

  const result = await fetchPublishedPostBySlug(context.env, slug);

  if (result.status === 'not_found') {
    const notFoundTitle = `Post Not Found | ${OWNER_NAME}`;
    const notFoundDesc =
      'The blog post you are looking for does not exist or is no longer available.';
    const fallbackHtml =
      `<main><h1>Post Not Found</h1><p>${escapeHtml(notFoundDesc)}</p>` +
      `<a href="/blog">Return to blog</a></main>`;

    return renderCsrShellWithMeta(
      context.env,
      context.request.url,
      {
        title: notFoundTitle,
        description: notFoundDesc,
        robots: 'noindex',
        ogType: 'website',
        ogUrl: `${SITE_URL}/blog/${encodeURIComponent(slug)}`,
      },
      fallbackHtml,
      404,
      'no-store',
    );
  }

  if (result.status === 'error') {
    const errTitle = `Blog Post Unavailable | ${OWNER_NAME}`;
    const errDesc = 'Unable to load this blog post right now. Please try again later.';
    const fallbackHtml =
      `<main><h1>Unable to load post</h1><p>${escapeHtml(errDesc)}</p>` +
      `<a href="/blog">Return to blog</a></main>`;

    return renderCsrShellWithMeta(
      context.env,
      context.request.url,
      {
        title: errTitle,
        description: errDesc,
        robots: 'noindex',
        ogType: 'website',
        ogUrl: `${SITE_URL}/blog/${encodeURIComponent(slug)}`,
      },
      fallbackHtml,
      503,
      'no-store',
    );
  }

  const { post } = result;
  const canonicalUrl = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
  const description = post.summary?.trim() || BLOG_LIST_DESCRIPTION;
  const tagsHtml = Array.isArray(post.tags)
    ? post.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join(' ')
    : '';
  // Plain escaped fallback text for non-JS crawlers (full sanitized Markdown renders in Angular).
  const safeBodyFallback = post.body
    ? post.body
        .split(/\n{2,}/)
        .map((block) => `<p>${escapeHtml(block)}</p>`)
        .join('')
    : '';

  const fallbackHtml =
    `<main><article>` +
    `<h1>${escapeHtml(post.title)}</h1>` +
    `<time datetime="${escapeHtml(post.published_at)}">${escapeHtml(formatUtcDate(post.published_at))}</time>` +
    (tagsHtml ? `<div>${tagsHtml}</div>` : '') +
    (post.summary ? `<p>${escapeHtml(post.summary)}</p>` : '') +
    safeBodyFallback +
    `</article></main>`;

  return renderCsrShellWithMeta(
    context.env,
    context.request.url,
    {
      title: `${post.title} | ${OWNER_NAME}`,
      description,
      robots: 'index, follow',
      canonicalUrl,
      ogType: 'article',
      ogUrl: canonicalUrl,
      articlePublishedTime: post.published_at,
      articleModifiedTime: post.updated_at,
    },
    fallbackHtml,
    200,
    'public, max-age=60, s-maxage=300',
  );
};
