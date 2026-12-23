import { Component, inject } from '@angular/core';
import { ABOUT_COPY, APP_CONFIG, BACKGROUND_ITEMS, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';
import { SiteSettingsService } from '../core/services/site-settings.service';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  private readonly seo = inject(SeoService);
  readonly settings = inject(SiteSettingsService).settings;

  readonly aboutCopy = ABOUT_COPY;
  readonly background = BACKGROUND_ITEMS;
  readonly uiCopy = UI_COPY;

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.about.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.about.description,
      path: '/about',
    });
  }
}
