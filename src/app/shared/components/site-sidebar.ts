import { Component, computed, inject } from '@angular/core';
import { APP_CONFIG } from '../../app.constants';
import { SiteSettingsService } from '../../core/services/site-settings.service';

@Component({
  selector: 'app-site-sidebar',
  standalone: true,
  templateUrl: './site-sidebar.html',
  styleUrl: './site-sidebar.scss',
})
export class SiteSidebar {
  readonly settings = inject(SiteSettingsService).settings;
  readonly appConfig = APP_CONFIG;

  readonly hasContactLinks = computed(() => {
    const s = this.settings();
    return !!(s.contactEmail || s.linkedinUrl || s.githubUrl || s.resumeUrl);
  });
}
