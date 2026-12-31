import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, UI_COPY } from '../../app.constants';
import { SiteSettingsService } from '../../core/services/site-settings.service';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  readonly settings = inject(SiteSettingsService).settings;
  readonly currentYear = new Date().getFullYear();
  readonly appConfig = APP_CONFIG;
  readonly uiCopy = UI_COPY;
}
