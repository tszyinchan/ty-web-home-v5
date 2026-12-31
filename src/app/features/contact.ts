import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';
import { SiteSettingsService } from '../core/services/site-settings.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private readonly seo = inject(SeoService);

  readonly settings = inject(SiteSettingsService).settings;
  readonly uiCopy = UI_COPY;

  readonly hasLinks = computed(() => {
    const s = this.settings();
    return !!(s.contactEmail || s.linkedinUrl || s.githubUrl || s.resumeUrl);
  });

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.contact.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.contact.description,
      path: '/contact',
    });
  }
}
