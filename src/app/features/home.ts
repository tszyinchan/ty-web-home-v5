import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CASE_STUDIES, HOME_COPY, SEO_DEFAULTS, UI_COPY } from '../app.constants';
import { ProjectStory } from '../core/models/site.models';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly seo = inject(SeoService);

  readonly homeCopy = HOME_COPY;
  readonly uiCopy = UI_COPY;
  readonly quickIndex: ProjectStory[] = HOME_COPY.quickIndexSlugs
    .map((slug) => CASE_STUDIES[slug])
    .filter((item): item is ProjectStory => !!item);

  constructor() {
    this.seo.updateMetaTags({
      title: SEO_DEFAULTS.title,
      description: SEO_DEFAULTS.description,
      path: '/',
    });
  }
}
