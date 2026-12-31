import { Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { APP_CONFIG, CASE_STUDIES, HOME_COPY, UI_COPY } from '../../app.constants';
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
  readonly appConfig = APP_CONFIG;
  readonly mobileNavOpen = input<boolean>(false);
  readonly toggleMobileNav = output<void>();

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  private readonly currentPath = computed(() => this.currentUrl().split(/[?#]/)[0] || '/');

  readonly bannerTitle = computed(() => {
    const path = this.currentPath();
    if (path === '/') return HOME_COPY.heading;
    if (path.startsWith('/case/')) {
      const slug = path.slice('/case/'.length);
      return CASE_STUDIES[slug]?.title ?? UI_COPY.home.projectsTitle;
    }
    if (path === '/blog' || path.startsWith('/blog/')) return UI_COPY.blog.title;
    if (path === '/sitemap') return UI_COPY.sitemap.title;
    return HOME_COPY.heading;
  });

  readonly bannerIsPageHeading = computed(() => {
    const path = this.currentPath();
    if (path.startsWith('/case/') || path.startsWith('/blog/')) return false;
    return true;
  });
}
