import { Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, LOADING_SKELETON_DELAY_MS, UI_COPY } from '../app.constants';
import { BlogPost, formatBlogDate } from '../core/models/blog.models';
import { BlogService } from '../core/services/blog.service';
import { MarkdownService } from '../core/services/markdown.service';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './blog-post.html',
  styleUrl: './blog-post.scss',
})
export class BlogPostPage {
  slug = input<string>();

  private readonly blogService = inject(BlogService);
  private readonly markdown = inject(MarkdownService);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  readonly uiCopy = UI_COPY;
  readonly appConfig = APP_CONFIG;
  readonly formatDate = formatBlogDate;

  readonly state = signal<'loading' | 'loaded' | 'not_found' | 'error'>('loading');
  readonly post = signal<BlogPost | null>(null);
  readonly errorMessage = signal<string>('');
  readonly showSkeleton = signal<boolean>(false);
  readonly animateReveal = signal<boolean>(false);

  readonly renderedBody = computed<SafeHtml>(() => {
    const current = this.post();
    return current ? this.markdown.renderToSafeHtml(current.body) : '';
  });

  readonly showUpdatedDate = computed<boolean>(() => {
    const current = this.post();
    if (!current) {
      return false;
    }
    return formatBlogDate(current.updatedAt) !== formatBlogDate(current.publishedAt);
  });

  private activeRequestId = 0;
  private skeletonTimer: ReturnType<typeof setTimeout> | null = null;
  private isDestroyed = false;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
      this.clearSkeletonTimer();
    });

    effect(() => {
      const currentSlug = this.slug() ?? '';
      void this.loadPost(currentSlug);
    });
  }

  private clearSkeletonTimer(): void {
    if (this.skeletonTimer !== null) {
      clearTimeout(this.skeletonTimer);
      this.skeletonTimer = null;
    }
  }

  private applyPostSeo(loaded: BlogPost): void {
    this.seo.updateMetaTags({
      title: `${loaded.title} | ${this.appConfig.ownerName}`,
      description: loaded.summary || this.uiCopy.blog.description,
      path: `/blog/${encodeURIComponent(loaded.slug)}`,
      ogType: 'article',
      articlePublishedTime: loaded.publishedAt,
      articleModifiedTime: loaded.updatedAt,
    });
  }

  private async refreshPostInBackground(slug: string, requestId: number): Promise<void> {
    const result = await this.blogService.getPublishedPostBySlug(slug, { forceRefresh: true });
    if (this.isDestroyed || requestId !== this.activeRequestId) {
      return;
    }

    if (result.status === 'ok') {
      this.post.set(result.data);
      this.applyPostSeo(result.data);
    }
  }

  private async loadPost(slug: string): Promise<void> {
    const requestId = ++this.activeRequestId;
    this.clearSkeletonTimer();
    this.showSkeleton.set(false);
    this.animateReveal.set(false);
    this.errorMessage.set('');

    const cached = this.blogService.peekPublishedPostBySlug(slug);
    if (cached !== null) {
      this.post.set(cached);
      this.state.set('loaded');
      this.applyPostSeo(cached);
      if (!this.blogService.isPostFresh(slug)) {
        void this.refreshPostInBackground(slug, requestId);
      }
      return;
    }

    this.state.set('loading');
    this.post.set(null);
    this.skeletonTimer = setTimeout(() => {
      if (requestId === this.activeRequestId) {
        this.showSkeleton.set(true);
      }
    }, LOADING_SKELETON_DELAY_MS);

    try {
      const result = await this.blogService.getPublishedPostBySlug(slug);
      if (this.isDestroyed || requestId !== this.activeRequestId) {
        return;
      }

      if (result.status === 'not_found') {
        this.animateReveal.set(true);
        this.state.set('not_found');
        this.seo.updateMetaTags({
          title: `${this.uiCopy.blog.notFoundTitle} | ${this.appConfig.ownerName}`,
          description: this.uiCopy.blog.notFoundDesc,
          path: `/blog/${encodeURIComponent(slug)}`,
          robots: 'noindex',
          omitCanonical: true,
        });
        return;
      }

      if (result.status === 'error') {
        this.errorMessage.set(result.message);
        this.animateReveal.set(true);
        this.state.set('error');
        this.seo.updateMetaTags({
          title: `${this.uiCopy.blog.postErrorTitle} | ${this.appConfig.ownerName}`,
          description: result.message,
          path: `/blog/${encodeURIComponent(slug)}`,
          robots: 'noindex',
          omitCanonical: true,
        });
        return;
      }

      const loaded = result.data;
      this.post.set(loaded);
      this.animateReveal.set(true);
      this.state.set('loaded');
      this.applyPostSeo(loaded);
    } finally {
      if (requestId === this.activeRequestId) {
        this.clearSkeletonTimer();
      }
    }
  }
}
