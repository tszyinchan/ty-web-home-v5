import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, LOADING_SKELETON_DELAY_MS, UI_COPY } from '../app.constants';
import { BlogPost, formatBlogDate } from '../core/models/blog.models';
import { BlogService } from '../core/services/blog.service';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './blog-list.html',
  styleUrl: './blog-list.scss',
})
export class BlogList {
  private readonly blogService = inject(BlogService);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  private skeletonTimer: ReturnType<typeof setTimeout> | null = null;
  private isDestroyed = false;

  readonly uiCopy = UI_COPY;
  readonly appConfig = APP_CONFIG;
  readonly formatDate = formatBlogDate;
  readonly skeletonRows = [0, 1, 2];

  readonly state = signal<'loading' | 'loaded' | 'error'>('loading');
  readonly posts = signal<BlogPost[]>([]);
  readonly errorMessage = signal<string>('');
  readonly showSkeleton = signal<boolean>(false);
  readonly animateReveal = signal<boolean>(false);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
      this.clearSkeletonTimer();
    });

    this.seo.updateMetaTags({
      title: `${this.uiCopy.blog.title} | ${this.appConfig.ownerName}`,
      description: this.uiCopy.blog.description,
      path: '/blog',
    });

    const cached = this.blogService.peekPublishedPosts();
    if (cached !== null) {
      this.posts.set(cached);
      this.state.set('loaded');
      if (!this.blogService.isListFresh()) {
        void this.refreshInBackground();
      }
      return;
    }

    void this.loadPosts();
  }

  prefetchPost(slug: string): void {
    this.blogService.prefetchPostBySlug(slug);
  }

  private clearSkeletonTimer(): void {
    if (this.skeletonTimer !== null) {
      clearTimeout(this.skeletonTimer);
      this.skeletonTimer = null;
    }
  }

  private async refreshInBackground(): Promise<void> {
    const result = await this.blogService.getPublishedPosts({ forceRefresh: true });
    if (this.isDestroyed || result.status !== 'ok') {
      return;
    }
    this.posts.set(result.data);
  }

  private async loadPosts(): Promise<void> {
    this.state.set('loading');
    this.showSkeleton.set(false);
    this.animateReveal.set(false);
    this.clearSkeletonTimer();
    this.skeletonTimer = setTimeout(() => {
      this.showSkeleton.set(true);
    }, LOADING_SKELETON_DELAY_MS);

    try {
      const result = await this.blogService.getPublishedPosts();
      if (this.isDestroyed) {
        return;
      }

      if (result.status === 'error') {
        this.errorMessage.set(result.message);
        this.posts.set([]);
        this.state.set('error');
        return;
      }

      this.posts.set(result.data);
      this.errorMessage.set('');
      this.animateReveal.set(true);
      this.state.set('loaded');
    } finally {
      this.clearSkeletonTimer();
    }
  }
}
