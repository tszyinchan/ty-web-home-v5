import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { APP_CONFIG, UI_COPY } from '../../app.constants';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  private readonly router = inject(Router);
  readonly currentYear = new Date().getFullYear();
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

  readonly isBlogRoute = computed(() => {
    const path = this.currentPath();
    return path === '/blog' || path.startsWith('/blog/');
  });

  readonly versionLine = computed(() => {
    const { major, minor, patch } = this.appConfig.version;
    const base = `Site v${major}.${minor}.${patch} (${this.appConfig.versionDate})`;
    return this.isBlogRoute()
      ? `${base}.`
      : `${base}, content updated ${this.appConfig.contentLastUpdated}.`;
  });
}
