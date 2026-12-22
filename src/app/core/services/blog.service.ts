import { Injectable, inject } from '@angular/core';
import {
  BLOG_POST_PUBLIC_COLUMNS,
  BLOG_POST_PUBLIC_VIEW,
  BlogListResult,
  BlogPostResult,
  BlogPostRow,
  normalizeBlogPost,
} from '../models/blog.models';
import { SupabaseService } from './supabase.service';

const LIST_ERROR_MESSAGE = 'Unable to load blog posts right now. Please try again later.';
const POST_ERROR_MESSAGE = 'Unable to load this blog post right now. Please try again later.';

@Injectable({ providedIn: 'root' })
export class BlogService {
  private readonly supabase = inject(SupabaseService).client;

  async getPublishedPosts(): Promise<BlogListResult> {
    try {
      const { data, error } = await this.supabase
        .from(BLOG_POST_PUBLIC_VIEW)
        .select(BLOG_POST_PUBLIC_COLUMNS)
        .order('published_at', { ascending: false });

      if (error) {
        console.warn('Blog list query failed.', error.message);
        return { status: 'error', message: LIST_ERROR_MESSAGE };
      }

      const rows = (data ?? []) as BlogPostRow[];
      return {
        status: 'ok',
        data: rows.map((row) => normalizeBlogPost(row)),
      };
    } catch (e) {
      console.warn('Exception fetching blog posts.', e);
      return { status: 'error', message: LIST_ERROR_MESSAGE };
    }
  }

  async getPublishedPostBySlug(slug: string): Promise<BlogPostResult> {
    const trimmedSlug = slug.trim();
    if (!trimmedSlug) {
      return { status: 'not_found' };
    }

    try {
      const { data, error } = await this.supabase
        .from(BLOG_POST_PUBLIC_VIEW)
        .select(BLOG_POST_PUBLIC_COLUMNS)
        .eq('slug', trimmedSlug)
        .maybeSingle();

      if (error) {
        console.warn('Blog post query failed.', error.message);
        return { status: 'error', message: POST_ERROR_MESSAGE };
      }

      if (!data) {
        return { status: 'not_found' };
      }

      return {
        status: 'ok',
        data: normalizeBlogPost(data as BlogPostRow),
      };
    } catch (e) {
      console.warn('Exception fetching blog post.', e);
      return { status: 'error', message: POST_ERROR_MESSAGE };
    }
  }
}
