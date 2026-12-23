export const BLOG_POST_PUBLIC_VIEW = 'tyapp_blog_post_public';

export const BLOG_POST_PUBLIC_COLUMNS =
  'slug, title, summary, body, tags, published_at, updated_at';

export interface BlogPostRow {
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  tags: string[] | null;
  published_at: string;
  updated_at: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  summary: string;
  body: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
}

export type BlogListResult =
  | { status: 'ok'; data: BlogPost[] }
  | { status: 'error'; message: string };

export type BlogPostResult =
  | { status: 'ok'; data: BlogPost }
  | { status: 'not_found' }
  | { status: 'error'; message: string };

export function normalizeBlogPost(row: BlogPostRow): BlogPost {
  const tags = Array.isArray(row.tags)
    ? row.tags.filter((tag): tag is string => typeof tag === 'string' && tag.trim().length > 0)
    : [];

  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary ?? '',
    body: row.body ?? '',
    tags,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

export function formatBlogDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
