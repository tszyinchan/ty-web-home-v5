import { Injectable, inject } from '@angular/core';
import {
  BLOG_POST_PUBLIC_COLUMNS,
  BLOG_POST_PUBLIC_VIEW,
  BlogListResult,
  BlogPost,
  BlogPostResult,
  BlogPostRow,
  normalizeBlogPost,
} from '../models/blog.models';
import { SupabaseService } from './supabase.service';

const LIST_ERROR_MESSAGE = 'Unable to load blog posts right now.';
const POST_ERROR_MESSAGE = 'Unable to load this blog post right now.';
const BLOG_FETCH_TIMEOUT_MS = 8000;
const BLOG_CACHE_TTL_MS = 60_000;

@Injectable({ providedIn: 'root' })
export class BlogService {
  private readonly supabase = inject(SupabaseService).client;
  private cachedList: BlogPost[] | null = null;
  private listFetchedAt = 0;
  private listInFlight: Promise<BlogListResult> | null = null;
  private readonly cachedPosts = new Map<string, BlogPost>();
  private readonly postFetchedAt = new Map<string, number>();
  private readonly postInFlight = new Map<string, Promise<BlogPostResult>>();

  peekPublishedPosts(): BlogPost[] | null {
    return this.cachedList;
  }

  isListFresh(): boolean {
    return this.cachedList !== null && Date.now() - this.listFetchedAt < BLOG_CACHE_TTL_MS;
  }

  peekPublishedPostBySlug(slug: string): BlogPost | null {
    const trimmedSlug = slug.trim();
    if (!trimmedSlug) {
      return null;
    }
    return this.cachedPosts.get(trimmedSlug) ?? null;
  }

  isPostFresh(slug: string): boolean {
    const trimmedSlug = slug.trim();
    const fetchedAt = this.postFetchedAt.get(trimmedSlug);
    return (
      this.cachedPosts.has(trimmedSlug) &&
      fetchedAt !== undefined &&
      Date.now() - fetchedAt < BLOG_CACHE_TTL_MS
    );
  }

  prefetchPosts(): void {
    if (this.isListFresh() || this.listInFlight) {
      return;
    }
    void this.getPublishedPosts({ forceRefresh: true });
  }

  prefetchPostBySlug(slug: string): void {
    const trimmedSlug = slug.trim();
    if (!trimmedSlug || this.isPostFresh(trimmedSlug) || this.postInFlight.has(trimmedSlug)) {
      return;
    }
    void this.getPublishedPostBySlug(trimmedSlug, { forceRefresh: true });
  }

  getPublishedPosts(options?: { forceRefresh?: boolean }): Promise<BlogListResult> {
    if (!options?.forceRefresh && this.isListFresh() && this.cachedList !== null) {
      return Promise.resolve({ status: 'ok', data: this.cachedList });
    }

    if (this.listInFlight) {
      return this.listInFlight;
    }

    const request = this.fetchPublishedPosts().finally(() => {
      this.listInFlight = null;
    });
    this.listInFlight = request;
    return request;
  }

  getPublishedPostBySlug(
    slug: string,
    options?: { forceRefresh?: boolean },
  ): Promise<BlogPostResult> {
    const trimmedSlug = slug.trim();
    if (!trimmedSlug) {
      return Promise.resolve({ status: 'not_found' });
    }

    if (!options?.forceRefresh && this.isPostFresh(trimmedSlug)) {
      const cached = this.cachedPosts.get(trimmedSlug);
      if (cached) {
        return Promise.resolve({ status: 'ok', data: cached });
      }
    }

    const existing = this.postInFlight.get(trimmedSlug);
    if (existing) {
      return existing;
    }

    const request = this.fetchPublishedPostBySlug(trimmedSlug).finally(() => {
      this.postInFlight.delete(trimmedSlug);
    });
    this.postInFlight.set(trimmedSlug, request);
    return request;
  }

  private async fetchPublishedPosts(): Promise<BlogListResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), BLOG_FETCH_TIMEOUT_MS);

    try {
      const { data, error } = await this.supabase
        .from(BLOG_POST_PUBLIC_VIEW)
        .select(BLOG_POST_PUBLIC_COLUMNS)
        .order('published_at', { ascending: false })
        .abortSignal(controller.signal);

      if (error) {
        console.warn('Blog list query failed.', error.message);
        return { status: 'error', message: LIST_ERROR_MESSAGE };
      }

      const rows = (data ?? []) as BlogPostRow[];
      const posts = rows.map((row) => normalizeBlogPost(row));
      const now = Date.now();
      this.cachedList = posts;
      this.listFetchedAt = now;
      for (const post of posts) {
        this.cachedPosts.set(post.slug, post);
        this.postFetchedAt.set(post.slug, now);
      }

      return { status: 'ok', data: posts };
    } catch (e) {
      console.warn('Exception fetching blog posts.', e);
      return { status: 'error', message: LIST_ERROR_MESSAGE };
    } finally {
      clearTimeout(timer);
    }
  }

  private async fetchPublishedPostBySlug(trimmedSlug: string): Promise<BlogPostResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), BLOG_FETCH_TIMEOUT_MS);

    try {
      const { data, error } = await this.supabase
        .from(BLOG_POST_PUBLIC_VIEW)
        .select(BLOG_POST_PUBLIC_COLUMNS)
        .eq('slug', trimmedSlug)
        .abortSignal(controller.signal)
        .maybeSingle();

      if (error) {
        console.warn('Blog post query failed.', error.message);
        return { status: 'error', message: POST_ERROR_MESSAGE };
      }

      if (!data) {
        this.cachedPosts.delete(trimmedSlug);
        this.postFetchedAt.delete(trimmedSlug);
        return { status: 'not_found' };
      }

      const post = normalizeBlogPost(data as BlogPostRow);
      this.cachedPosts.set(post.slug, post);
      this.postFetchedAt.set(post.slug, Date.now());
      return { status: 'ok', data: post };
    } catch (e) {
      console.warn('Exception fetching blog post.', e);
      return { status: 'error', message: POST_ERROR_MESSAGE };
    } finally {
      clearTimeout(timer);
    }
  }
}
