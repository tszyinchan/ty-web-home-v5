import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, LOADING_SKELETON_DELAY_MS, UI_COPY } from '../app.constants';
import { SeoService } from '../core/services/seo.service';
import { SiteSettingsService } from '../core/services/site-settings.service';

const COPY_RESET_MS = 2000;

function formatDisplayUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, '');
    const path = parsed.pathname.replace(/\/+$/, '');
    return `${host}${path}`;
  } catch {
    return trimmed.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }
}

function isPdfUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.pathname.toLowerCase().endsWith('.pdf');
  } catch {
    return /\.pdf($|[?#])/i.test(trimmed);
  }
}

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
  private copyTimer: ReturnType<typeof setTimeout> | null = null;
  private waitedForLoad = false;

  readonly settings = this.settingsService.settings;
  readonly settingsStatus = this.settingsService.status;
  readonly uiCopy = UI_COPY;
  readonly skeletonRows = [0, 1, 2, 3];

  readonly showSkeleton = signal<boolean>(false);
  readonly animateReveal = signal<boolean>(false);
  readonly copiedEmail = signal<boolean>(false);

  readonly linkedinDisplay = computed(() => formatDisplayUrl(this.settings().linkedinUrl));
  readonly githubDisplay = computed(() => formatDisplayUrl(this.settings().githubUrl));
  readonly resumeDisplay = computed(() => formatDisplayUrl(this.settings().resumeUrl));
  readonly resumeIsPdf = computed(() => isPdfUrl(this.settings().resumeUrl));

  readonly linkCount = computed(() => {
    const s = this.settings();
    return [s.contactEmail, s.linkedinUrl, s.githubUrl, s.resumeUrl].filter(Boolean).length;
  });

  readonly hasLinks = computed(() => this.linkCount() > 0);

  constructor() {
    this.seo.updateMetaTags({
      title: `${UI_COPY.contact.title} | ${APP_CONFIG.ownerName}`,
      description: UI_COPY.contact.description,
      path: '/contact',
    });

    this.destroyRef.onDestroy(() => {
      this.clearSkeletonTimer();
      this.clearCopyTimer();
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

  async copyEmail(): Promise<void> {
    const email = this.settings().contactEmail.trim();
    if (!email || typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }

    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return;
    }

    this.copiedEmail.set(true);
    this.clearCopyTimer();
    this.copyTimer = setTimeout(() => {
      this.copiedEmail.set(false);
    }, COPY_RESET_MS);
  }

  private clearSkeletonTimer(): void {
    if (this.skeletonTimer !== null) {
      clearTimeout(this.skeletonTimer);
      this.skeletonTimer = null;
    }
  }

  private clearCopyTimer(): void {
    if (this.copyTimer !== null) {
      clearTimeout(this.copyTimer);
      this.copyTimer = null;
    }
  }
}
