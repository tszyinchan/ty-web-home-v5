import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, UI_COPY } from '../app.constants';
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

  readonly uiCopy = UI_COPY;
  readonly appConfig = APP_CONFIG;
  readonly formatDate = formatBlogDate;

  readonly state = signal<'loading' | 'loaded' | 'error'>('loading');
  readonly posts = signal<BlogPost[]>([]);
  readonly errorMessage = signal<string>('');

  constructor() {
    this.seo.updateMetaTags({
      title: `${this.uiCopy.blog.title} | ${this.appConfig.ownerName}`,
      description: this.uiCopy.blog.description,
      path: '/blog',
    });

    void this.loadPosts();
  }

  private async loadPosts(): Promise<void> {
    this.state.set('loading');
    const result = await this.blogService.getPublishedPosts();

    if (result.status === 'error') {
      this.errorMessage.set(result.message);
      this.posts.set([]);
      this.state.set('error');
      return;
    }

    this.posts.set(result.data);
    this.errorMessage.set('');
    this.state.set('loaded');
  }
}
