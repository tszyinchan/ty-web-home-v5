import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, UI_COPY } from '../app.constants';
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

  readonly uiCopy = UI_COPY;
  readonly appConfig = APP_CONFIG;
  readonly formatDate = formatBlogDate;

  readonly state = signal<'loading' | 'loaded' | 'not_found' | 'error'>('loading');
  readonly post = signal<BlogPost | null>(null);
  readonly errorMessage = signal<string>('');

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

  constructor() {
    effect(() => {
      const currentSlug = this.slug() ?? '';
      void this.loadPost(currentSlug);
    });
  }

  private async loadPost(slug: string): Promise<void> {
    const requestId = ++this.activeRequestId;
    this.state.set('loading');
    this.post.set(null);
    this.errorMessage.set('');

    const result = await this.blogService.getPublishedPostBySlug(slug);
    if (requestId !== this.activeRequestId) {
      return;
    }

    if (result.status === 'not_found') {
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
    this.state.set('loaded');
    this.seo.updateMetaTags({
      title: `${loaded.title} | ${this.appConfig.ownerName}`,
      description: loaded.summary || this.uiCopy.blog.description,
      path: `/blog/${encodeURIComponent(loaded.slug)}`,
      ogType: 'article',
      articlePublishedTime: loaded.publishedAt,
      articleModifiedTime: loaded.updatedAt,
    });
  }
}
