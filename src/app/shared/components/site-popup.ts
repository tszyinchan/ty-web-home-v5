import { Component, computed, effect, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SiteSettingsService } from '../../core/services/site-settings.service';

const POPUP_DISMISSED_KEY = 'tyweb_popup_dismissed';

@Component({
  selector: 'app-site-popup',
  standalone: true,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    @if (isVisible()) {
      <div class="popup-backdrop" (click)="dismiss()">
        <div
          class="popup-content"
          role="dialog"
          aria-modal="true"
          [attr.aria-labelledby]="popupTitle() ? 'site-popup-title' : null"
          [attr.aria-label]="popupTitle() ? null : 'Site notice'"
          (click)="$event.stopPropagation()"
        >
          @if (popupTitle()) {
            <h2 id="site-popup-title" class="popup-title">{{ popupTitle() }}</h2>
          }
          @if (popupMessage()) {
            <p class="popup-body">{{ popupMessage() }}</p>
          }
          <button type="button" class="btn-primary" (click)="dismiss()">Close</button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .popup-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background-color: rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(4px);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
      }
      .popup-content {
        background-color: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: 8px;
        padding: 2.5rem;
        max-width: 90%;
        width: 420px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        text-align: center;
        animation: popup-fade-in 0.3s ease-out forwards;
      }
      .popup-title {
        font-family: var(--font-display);
        font-size: 1.5rem;
        margin: 0 0 1rem 0;
        color: var(--color-text-primary);
      }
      .popup-body {
        font-size: 1rem;
        color: var(--color-text-secondary);
        line-height: 1.6;
        margin-bottom: 2rem;
      }
      .btn-primary {
        display: inline-block;
        padding: 0.6rem 1.5rem;
        background: var(--color-text-primary);
        color: var(--color-bg-primary);
        border: none;
        font-family: inherit;
        font-weight: 500;
        font-size: 1rem;
        cursor: pointer;
        border-radius: 4px;
        transition: opacity 0.2s;
      }
      .btn-primary:hover {
        opacity: 0.9;
      }
      @keyframes popup-fade-in {
        from {
          opacity: 0;
          transform: translateY(20px) scale(0.95);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `,
  ],
})
export class SitePopup {
  private readonly settings = inject(SiteSettingsService).settings;
  private readonly platformId = inject(PLATFORM_ID);

  readonly popupTitle = computed(() => this.settings().popupTitle?.trim() || '');
  readonly popupMessage = computed(() => this.settings().popupMessage?.trim() || '');
  private readonly contentKey = computed(() => {
    const title = this.popupTitle();
    const message = this.popupMessage();
    return title || message ? JSON.stringify([title, message]) : '';
  });

  readonly dismissed = signal(true);
  readonly isVisible = computed(
    () => this.settings().popupEnabled && !!this.contentKey() && !this.dismissed(),
  );

  constructor() {
    effect(() => {
      const enabled = this.settings().popupEnabled;
      const key = this.contentKey();

      if (!enabled || !key) {
        this.dismissed.set(true);
        return;
      }

      if (!isPlatformBrowser(this.platformId)) {
        this.dismissed.set(true);
        return;
      }

      const savedKey = localStorage.getItem(POPUP_DISMISSED_KEY);
      this.dismissed.set(savedKey === key);
    });
  }

  onEscape(): void {
    if (this.isVisible()) {
      this.dismiss();
    }
  }

  dismiss(): void {
    this.dismissed.set(true);
    const key = this.contentKey();
    if (key && isPlatformBrowser(this.platformId)) {
      localStorage.setItem(POPUP_DISMISSED_KEY, key);
    }
  }
}
