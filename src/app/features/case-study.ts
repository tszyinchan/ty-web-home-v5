import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, CASE_STUDIES, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';

@Component({
  selector: 'app-case-study',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './case-study.html',
  styleUrl: './case-study.scss',
})
export class CaseStudy {
  readonly slug = input<string>();
  readonly uiCopy = UI_COPY;
  readonly appConfig = APP_CONFIG;

  readonly caseData = computed(() => {
    const currentSlug = this.slug();
    return currentSlug ? CASE_STUDIES[currentSlug] : undefined;
  });

  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => {
      const data = this.caseData();
      if (data) {
        this.seo.updateMetaTags({
          title: `${data.title} | ${this.appConfig.ownerName}`,
          description: data.summary,
          path: `/case/${data.slug}`,
        });
      } else {
        const currentSlug = this.slug();
        this.seo.updateMetaTags({
          title: `${this.uiCopy.caseStudy.notFoundTitle} | ${this.appConfig.ownerName}`,
          description: this.uiCopy.caseStudy.notFoundDesc,
          path: currentSlug ? `/case/${encodeURIComponent(currentSlug)}` : undefined,
          robots: 'noindex, follow',
          omitCanonical: true,
        });
      }
    });
  }
}
