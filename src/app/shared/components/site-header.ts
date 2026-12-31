import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { APP_CONFIG, UI_COPY } from '../../app.constants';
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
  readonly uiCopy = UI_COPY;

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  private readonly currentPath = computed(() => this.currentUrl().split(/[?#]/)[0] || '/');

  readonly isHome = computed(() => this.currentPath() === '/');

  readonly activeNav = computed(() => {
    const path = this.currentPath();
    if (path === '/') return 'home';
    if (path.startsWith('/apps')) return 'apps';
    if (path.startsWith('/work') || path.startsWith('/case/')) return 'work';
    if (path.startsWith('/blog')) return 'blog';
    if (path.startsWith('/contact')) return 'contact';
    return '';
  });
}
