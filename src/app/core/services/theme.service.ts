import { Injectable, signal, effect, inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  public isDarkMode = signal<boolean>(false);

  private document = inject(DOCUMENT);
  private platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'tyweb_theme_pref';

  constructor() {
    this.initTheme();

    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.document.documentElement.classList.toggle('dark-theme', this.isDarkMode());
      }
    });
  }

  toggleTheme(): void {
    const next = !this.isDarkMode();
    this.isDarkMode.set(next);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.STORAGE_KEY, next ? 'dark' : 'light');
    }
  }

  private initTheme(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedTheme = localStorage.getItem(this.STORAGE_KEY);
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

      if (savedTheme) {
        this.isDarkMode.set(savedTheme === 'dark');
      } else {
        this.isDarkMode.set(mediaQuery.matches);
      }

      mediaQuery.addEventListener('change', (e) => {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
          this.isDarkMode.set(e.matches);
        }
      });
    }
  }
}
