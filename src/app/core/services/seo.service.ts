import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SEO_DEFAULTS, SITE_URL } from '../../app.constants';

export interface SeoData {
  title: string;
  description: string;
  /** Route path starting with '/', e.g. '/case/schema-sync'. Defaults to '/'. */
  path?: string;
  /** Defaults to 'index, follow'. Use 'noindex' or 'noindex, follow' for non-indexed routes. */
  robots?: string;
  /** Defaults to 'website'. Use 'article' for blog post detail pages. */
  ogType?: 'website' | 'article';
  /** ISO timestamp for article:published_time (only used when ogType is 'article'). */
  articlePublishedTime?: string;
  /** ISO timestamp for article:modified_time (only used when ogType is 'article'). */
  articleModifiedTime?: string;
  /** When true, removes any existing canonical <link> (useful for 404/not-found pages). */
  omitCanonical?: boolean;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  updateMetaTags(data: SeoData): void {
    const url = `${SITE_URL}${data.path ?? '/'}`;
    const ogType = data.ogType ?? 'website';

    this.titleService.setTitle(data.title);

    this.meta.updateTag({ name: 'description', content: data.description });
    this.meta.updateTag({ name: 'robots', content: data.robots ?? 'index, follow' });

    this.meta.updateTag({ property: 'og:type', content: ogType });
    this.meta.updateTag({ property: 'og:title', content: data.title });
    this.meta.updateTag({ property: 'og:description', content: data.description });
    if (data.omitCanonical && !data.path) {
      this.meta.removeTag('property="og:url"');
    } else {
      this.meta.updateTag({ property: 'og:url', content: url });
    }
    this.meta.updateTag({ property: 'og:image', content: SEO_DEFAULTS.ogImage });
    this.meta.updateTag({ property: 'og:image:alt', content: SEO_DEFAULTS.ogImageAlt });

    if (ogType === 'article' && data.articlePublishedTime) {
      this.meta.updateTag({
        property: 'article:published_time',
        content: data.articlePublishedTime,
      });
    } else {
      this.meta.removeTag('property="article:published_time"');
    }

    if (ogType === 'article' && data.articleModifiedTime) {
      this.meta.updateTag({
        property: 'article:modified_time',
        content: data.articleModifiedTime,
      });
    } else {
      this.meta.removeTag('property="article:modified_time"');
    }

    this.meta.updateTag({ name: 'twitter:title', content: data.title });
    this.meta.updateTag({ name: 'twitter:description', content: data.description });
    this.meta.updateTag({ name: 'twitter:image', content: SEO_DEFAULTS.ogImage });
    this.meta.updateTag({ name: 'twitter:image:alt', content: SEO_DEFAULTS.ogImageAlt });

    if (data.omitCanonical) {
      this.removeCanonicalUrl();
    } else {
      this.setCanonicalUrl(url);
    }
  }

  /**
   * The canonical <link> lives in <head>, outside any component's template, so there is
   * no Angular binding surface for it — same accepted-exception category as ThemeService's
   * <html> class toggling. Angular has no built-in service for <link> tags (Meta only
   * covers <meta>), so direct, minimal DOM access here is the standard approach.
   */
  private setCanonicalUrl(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private removeCanonicalUrl(): void {
    const link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    link?.remove();
  }

  /** Injects or updates the Person JSON-LD block (called from the root App component). */
  setPersonJsonLd(sameAs: string[] = []): void {
    const { person } = SEO_DEFAULTS;
    const selector = 'script[type="application/ld+json"][data-schema="person"]';
    let script = this.document.querySelector<HTMLScriptElement>(selector);
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-schema', 'person');
      this.document.head.appendChild(script);
    }
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: person.name,
      alternateName: person.alternateName,
      worksFor: {
        '@type': 'Organization',
        name: person.worksFor,
      },
      knowsAbout: person.knowsAbout,
      url: SITE_URL,
      description: SEO_DEFAULTS.description,
      ...(sameAs.length ? { sameAs } : {}),
    });
  }
}
