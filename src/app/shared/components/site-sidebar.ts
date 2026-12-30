import { Component, inject } from '@angular/core';
import { SiteSettingsService } from '../../core/services/site-settings.service';

@Component({
  selector: 'app-site-sidebar',
  standalone: true,
  templateUrl: './site-sidebar.html',
  styleUrl: './site-sidebar.scss',
})
export class SiteSidebar {
  readonly settings = inject(SiteSettingsService).settings;
}
