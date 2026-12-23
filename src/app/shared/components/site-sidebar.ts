import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { APP_CONFIG, UI_COPY } from '../../app.constants';
import { SiteSettingsService } from '../../core/services/site-settings.service';

@Component({
  selector: 'app-site-sidebar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-sidebar.html',
  styleUrl: './site-sidebar.scss',
})
export class SiteSidebar {
  private readonly router = inject(Router);
  readonly settings = inject(SiteSettingsService).settings;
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

  readonly activeNav = computed(() => {
    const path = this.currentUrl().split(/[?#]/)[0] || '/';
    if (path === '/') return 'home';
    if (path.startsWith('/projects') || path.startsWith('/case/')) return 'projects';
    if (path.startsWith('/blog')) return 'blog';
    if (path.startsWith('/about')) return 'about';
    if (path.startsWith('/sitemap')) return 'sitemap';
    return 'home';
  });

  readonly hasContactLinks = computed(() => {
    const s = this.settings();
    return !!(s.contactEmail || s.linkedinUrl || s.githubUrl || s.resumeUrl);
  });
}
