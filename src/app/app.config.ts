import {
  ApplicationConfig,
  PLATFORM_ID,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  provideAppInitializer,
  inject,
} from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { provideRouter, withInMemoryScrolling, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { SiteSettingsService } from './core/services/site-settings.service';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      }),
      withComponentInputBinding(),
    ),
    provideAppInitializer(() => {
      const settingsService = inject(SiteSettingsService);
      const platformId = inject(PLATFORM_ID);
      const request = settingsService.initializeSettings();
      // Await during server prerender (capped by timeout) so JSON-LD has sameAs; don't block browser first paint.
      return isPlatformServer(platformId) ? request : undefined;
    }),
    provideClientHydration(withEventReplay()),
  ],
};
