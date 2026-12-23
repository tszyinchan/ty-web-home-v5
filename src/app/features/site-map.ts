import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, getProjectList, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-site-map',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-map.html',
  styleUrl: './site-map.scss',
})
export class SiteMap {
  private readonly seo = inject(SeoService);

  readonly projects = getProjectList();
  readonly uiCopy = UI_COPY;

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.sitemap.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.sitemap.description,
      path: '/sitemap',
    });
  }
}
