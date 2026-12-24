import { Component, inject } from '@angular/core';
import { ABOUT_COPY, APP_CONFIG, BACKGROUND_ITEMS, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  private readonly seo = inject(SeoService);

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
