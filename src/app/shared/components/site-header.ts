import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { APP_CONFIG, CASE_STUDIES, HOME_COPY, UI_COPY } from '../../app.constants';
import { TextSize } from '../../core/models/site.models';
import { TextSizeService } from '../../core/services/text-size.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  private readonly router = inject(Router);
  readonly theme = inject(ThemeService);
  readonly textSize = inject(TextSizeService);
  readonly appConfig = APP_CONFIG;
  readonly uiCopy = UI_COPY;

  readonly sizeOptions: ReadonlyArray<{ value: TextSize; label: string; className: string }> = [
    { value: 'sm', label: 'Small text', className: 'size-btn size-sm' },
    { value: 'md', label: 'Default text', className: 'size-btn size-md' },
    { value: 'lg', label: 'Large text', className: 'size-btn size-lg' },
  ];

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  private readonly currentPath = computed(() => this.currentUrl().split(/[?#]/)[0] || '/');

  readonly activeNav = computed(() => {
    const path = this.currentPath();
    if (path === '/') return 'home';
    if (path.startsWith('/projects') || path.startsWith('/case/')) return 'projects';
    if (path.startsWith('/blog')) return 'blog';
    if (path.startsWith('/about')) return 'about';
    if (path.startsWith('/sitemap')) return 'sitemap';
    return 'home';
  });

  readonly bannerTitle = computed(() => {
    const path = this.currentPath();
    if (path === '/') return HOME_COPY.heading;
    if (path === '/projects') return UI_COPY.projects.title;
    if (path.startsWith('/case/')) {
      const slug = path.slice('/case/'.length);
      return CASE_STUDIES[slug]?.title ?? UI_COPY.projects.title;
    }
    if (path === '/blog' || path.startsWith('/blog/')) return UI_COPY.blog.title;
    if (path === '/about') return UI_COPY.about.title;
    if (path === '/sitemap') return UI_COPY.sitemap.title;
    return HOME_COPY.heading;
  });

  readonly bannerIsPageHeading = computed(() => {
    const path = this.currentPath();
    if (path.startsWith('/case/') || path.startsWith('/blog/')) return false;
    return true;
  });
}
