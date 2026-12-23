import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, getProjectList, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  private readonly seo = inject(SeoService);

  readonly projects = getProjectList();
  readonly uiCopy = UI_COPY;

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.projects.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.projects.description,
      path: '/projects',
    });
  }
}
