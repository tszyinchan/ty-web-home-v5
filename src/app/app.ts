import { Component, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { NoticeBar } from './shared/components/notice-bar';
import { SiteFooter } from './shared/components/site-footer';
import { SiteHeader } from './shared/components/site-header';
import { SitePopup } from './shared/components/site-popup';
import { SiteSidebar } from './shared/components/site-sidebar';
import { SeoService } from './core/services/seo.service';
import { SiteSettingsService } from './core/services/site-settings.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteSidebar, SiteFooter, NoticeBar, SitePopup],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: {
    '(document:keydown.escape)': 'closeMobileNav()',
  },
})
export class App {
  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);
  private readonly settings = inject(SiteSettingsService).settings;
  readonly mobileNavOpen = signal(false);

  constructor() {
    effect(() => {
      const { linkedinUrl, githubUrl } = this.settings();
      const sameAs = [linkedinUrl, githubUrl].filter((url): url is string => !!url);
      this.seo.setPersonJsonLd(sameAs);
    });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.mobileNavOpen.set(false));
  }

  toggleMobileNav(): void {
    this.mobileNavOpen.update((open) => !open);
  }

  closeMobileNav(): void {
    this.mobileNavOpen.set(false);
  }
}
