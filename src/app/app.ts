import { Component, computed, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NoticeBar } from './shared/components/notice-bar';
import { SiteFooter } from './shared/components/site-footer';
import { SiteHeader } from './shared/components/site-header';
import { SitePopup } from './shared/components/site-popup';
import { SiteSidebar } from './shared/components/site-sidebar';
import { SeoService } from './core/services/seo.service';
import { SiteSettingsService } from './core/services/site-settings.service';
import { TextSizeService } from './core/services/text-size.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteSidebar, SiteFooter, NoticeBar, SitePopup],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly seo = inject(SeoService);
  private readonly settings = inject(SiteSettingsService).settings;
  readonly textSize = inject(TextSizeService);

  readonly hasContactLinks = computed(() => {
    const s = this.settings();
    return !!(s.contactEmail || s.linkedinUrl || s.githubUrl || s.resumeUrl);
  });

  constructor() {
    effect(() => {
      const { linkedinUrl, githubUrl } = this.settings();
      const sameAs = [linkedinUrl, githubUrl].filter((url): url is string => !!url);
      this.seo.setPersonJsonLd(sameAs);
    });
  }
}
