import {
  CONTENT_LAST_UPDATED,
  Env,
  SITE_URL,
  STATIC_SITEMAP_URLS,
  escapeXml,
  fetchPublishedPosts,
  toSitemapLastmod,
} from './_lib/blog-data';

export const onRequestGet = async (context: { env: Env }): Promise<Response> => {
  const result = await fetchPublishedPosts(context.env);
  const urlEntries: string[] = [];

  for (const entry of STATIC_SITEMAP_URLS) {
    urlEntries.push(
      [
        '  <url>',
        `    <loc>${escapeXml(`${SITE_URL}${entry.path}`)}</loc>`,
        `    <lastmod>${escapeXml(CONTENT_LAST_UPDATED)}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        '  </url>',
      ].join('\n'),
    );
  }

  let blogLastmod: string | null = null;
  const postEntries: string[] = [];

  if (result.ok) {
    for (const post of result.posts) {
      const lastmod = toSitemapLastmod(post.updated_at || post.published_at);
      if (lastmod && (!blogLastmod || lastmod > blogLastmod)) {
        blogLastmod = lastmod;
      }

      const loc = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
      const lines = ['  <url>', `    <loc>${escapeXml(loc)}</loc>`];
      if (lastmod) {
        lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
      }
      lines.push('    <changefreq>monthly</changefreq>');
      lines.push('    <priority>0.7</priority>');
      lines.push('  </url>');
      postEntries.push(lines.join('\n'));
    }
  }

  const blogIndexLines = ['  <url>', `    <loc>${escapeXml(`${SITE_URL}/blog`)}</loc>`];
  if (blogLastmod) {
    blogIndexLines.push(`    <lastmod>${escapeXml(blogLastmod)}</lastmod>`);
  }
  blogIndexLines.push('    <changefreq>weekly</changefreq>');
  blogIndexLines.push('    <priority>0.8</priority>');
  blogIndexLines.push('  </url>');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlEntries,
    blogIndexLines.join('\n'),
    ...postEntries,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': result.ok ? 'public, max-age=300' : 'public, max-age=60',
    },
  });
};
