import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ABOUT_COPY, APP_CONFIG, SEO_DEFAULTS, UI_COPY } from '../app.constants';
import { BlogService } from '../core/services/blog.service';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly seo = inject(SeoService);
  private readonly blogService = inject(BlogService);

  readonly appConfig = APP_CONFIG;
  readonly aboutCopy = ABOUT_COPY;
  readonly uiCopy = UI_COPY;

  constructor() {
    this.seo.updateMetaTags({
      title: SEO_DEFAULTS.title,
      description: SEO_DEFAULTS.description,
      path: '/',
    });
  }

  prefetchBlog(): void {
    this.blogService.prefetchPosts();
  }
}
