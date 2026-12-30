import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ABOUT_COPY,
  getProjectList,
  HOME_BUILDS,
  SEO_DEFAULTS,
  UI_COPY,
} from '../app.constants';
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

  readonly aboutCopy = ABOUT_COPY;
  readonly builds = HOME_BUILDS;
  readonly notes = getProjectList().filter((item) => item.slug !== 'livestrap');
  readonly uiCopy = UI_COPY;

  constructor() {
    this.seo.updateMetaTags({
      title: SEO_DEFAULTS.title,
      description: SEO_DEFAULTS.description,
      path: '/',
    });
  }
}
