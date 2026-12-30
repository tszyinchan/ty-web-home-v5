import { Component, inject } from '@angular/core';
import { APP_CONFIG, UI_COPY, WORK_ITEMS } from '../app.constants';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-my-work',
  standalone: true,
  templateUrl: './my-work.html',
  styleUrl: './my-work.scss',
})
export class MyWork {
  private readonly seo = inject(SeoService);

  readonly workItems = WORK_ITEMS;
  readonly uiCopy = UI_COPY;

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.myWork.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.myWork.description,
      path: '/my-work',
    });
  }
}
