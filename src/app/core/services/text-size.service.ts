import { PLATFORM_ID, Injectable, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TextSize } from '../models/site.models';

const STORAGE_KEY = 'tyweb_text_size';

function isTextSize(value: string | null): value is TextSize {
  return value === 'sm' || value === 'md' || value === 'lg';
}

@Injectable({ providedIn: 'root' })
export class TextSizeService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly size = signal<TextSize>('md');

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isTextSize(saved)) {
        this.size.set(saved);
      }
    }
  }

  setSize(next: TextSize): void {
    this.size.set(next);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(STORAGE_KEY, next);
    }
  }
}
