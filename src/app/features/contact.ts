import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, LOADING_SKELETON_DELAY_MS, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';
import { SiteSettingsService } from '../core/services/site-settings.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private readonly seo = inject(SeoService);
  private readonly settingsService = inject(SiteSettingsService);
  private readonly destroyRef = inject(DestroyRef);
  private skeletonTimer: ReturnType<typeof setTimeout> | null = null;
  private waitedForLoad = false;

  readonly settings = this.settingsService.settings;
  readonly settingsStatus = this.settingsService.status;
  readonly uiCopy = UI_COPY;
  readonly skeletonRows = [0, 1, 2, 3];

  readonly showSkeleton = signal<boolean>(false);
  readonly animateReveal = signal<boolean>(false);

  readonly hasLinks = computed(() => {
    const s = this.settings();
    return !!(s.contactEmail || s.linkedinUrl || s.githubUrl || s.resumeUrl);
  });

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.contact.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.contact.description,
      path: '/contact',
    });

    this.destroyRef.onDestroy(() => {
      this.clearSkeletonTimer();
    });

    effect(() => {
      const currentStatus = this.settingsStatus();
      if (currentStatus === 'loading') {
        this.waitedForLoad = true;
        this.clearSkeletonTimer();
        this.skeletonTimer = setTimeout(() => {
          this.showSkeleton.set(true);
        }, LOADING_SKELETON_DELAY_MS);
        return;
      }

      this.clearSkeletonTimer();
      this.showSkeleton.set(false);
      if (this.waitedForLoad) {
        this.animateReveal.set(true);
      }
    });
  }

  private clearSkeletonTimer(): void {
    if (this.skeletonTimer !== null) {
      clearTimeout(this.skeletonTimer);
      this.skeletonTimer = null;
    }
  }
}
