import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, UI_COPY } from '../app.constants';
import { BlogPost, formatBlogDate } from '../core/models/blog.models';
import { BlogService } from '../core/services/blog.service';
import { SeoService } from '../core/services/seo.service';

const ROMAN_MAP: ReadonlyArray<readonly [number, string]> = [
  [1000, 'm'],
  [900, 'cm'],
  [500, 'd'],
  [400, 'cd'],
  [100, 'c'],
  [90, 'xc'],
  [50, 'l'],
  [40, 'xl'],
  [10, 'x'],
  [9, 'ix'],
  [5, 'v'],
  [4, 'iv'],
  [1, 'i'],
];

function toRoman(num: number): string {
  let remaining = num;
  let result = '';
  for (const [value, symbol] of ROMAN_MAP) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }
  return `(${result})`;
}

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
  readonly formatRoman = toRoman;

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
