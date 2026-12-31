import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, getProjectList, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-past-work',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './past-work.html',
  styleUrl: './past-work.scss',
})
export class PastWork {
  private readonly seo = inject(SeoService);

  readonly items = getProjectList();
  readonly uiCopy = UI_COPY;

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.work.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.work.description,
      path: '/work',
    });
  }
}
