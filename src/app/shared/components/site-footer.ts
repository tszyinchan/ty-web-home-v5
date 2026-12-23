import { Component, inject } from '@angular/core';
import { APP_CONFIG } from '../../app.constants';
import { SiteSettingsService } from '../../core/services/site-settings.service';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  readonly settings = inject(SiteSettingsService).settings;
  readonly currentYear = new Date().getFullYear();
  readonly appConfig = APP_CONFIG;
}
