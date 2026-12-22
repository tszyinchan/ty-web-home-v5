import {
  BLOG_LIST_DESCRIPTION,
  BLOG_LIST_TITLE,
  Env,
  SITE_URL,
  escapeHtml,
  fetchPublishedPosts,
  formatUtcDate,
  renderCsrShellWithMeta,
} from '../_lib/blog-data';

export const onRequestGet = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const result = await fetchPublishedPosts(context.env);
  const canonicalUrl = `${SITE_URL}/blog`;

  let bodyHtml: string;
  if (!result.ok) {
    bodyHtml =
      '<main><h1>Blog</h1><p>Unable to load blog posts right now. Please try again later.</p></main>';
  } else if (result.posts.length === 0) {
    bodyHtml =
      '<main><h1>Blog</h1><p>No posts published yet. Check back soon.</p></main>';
  } else {
    const items = result.posts
      .map((post) => {
        const href = `/blog/${encodeURIComponent(post.slug)}`;
        const summary = post.summary ? `<p>${escapeHtml(post.summary)}</p>` : '';
        return (
          `<article>` +
          `<time datetime="${escapeHtml(post.published_at)}">${escapeHtml(formatUtcDate(post.published_at))}</time>` +
          `<h2><a href="${escapeHtml(href)}">${escapeHtml(post.title)}</a></h2>` +
          summary +
          `</article>`
        );
      })
      .join('');
    bodyHtml = `<main><h1>Blog</h1><p>${escapeHtml(BLOG_LIST_DESCRIPTION)}</p>${items}</main>`;
  }

  return renderCsrShellWithMeta(
    context.env,
    context.request.url,
    {
      title: BLOG_LIST_TITLE,
      description: BLOG_LIST_DESCRIPTION,
      robots: 'index, follow',
      canonicalUrl,
      ogType: 'website',
      ogUrl: canonicalUrl,
    },
    bodyHtml,
    result.ok ? 200 : 503,
    result.ok ? 'public, max-age=60, s-maxage=300' : 'no-store',
  );
};
