import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, SITE_APPS, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-apps',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './apps.html',
  styleUrl: './apps.scss',
})
export class Apps {
  private readonly seo = inject(SeoService);

  readonly apps = SITE_APPS;
  readonly uiCopy = UI_COPY;

  displayHost(url: string): string {
    return url.replace(/^https?:\/\//, '');
  }

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.apps.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.apps.description,
      path: '/apps',
    });
  }
}
