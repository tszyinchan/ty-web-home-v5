import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, UI_COPY } from '../../app.constants';
import { TextSize } from '../../core/models/site.models';
import { TextSizeService } from '../../core/services/text-size.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  readonly theme = inject(ThemeService);
  readonly textSize = inject(TextSizeService);
  readonly appConfig = APP_CONFIG;
  readonly uiCopy = UI_COPY;

  readonly sizeOptions: ReadonlyArray<{ value: TextSize; label: string; className: string }> = [
    { value: 'sm', label: 'Small text', className: 'size-btn size-sm' },
    { value: 'md', label: 'Default text', className: 'size-btn size-md' },
    { value: 'lg', label: 'Large text', className: 'size-btn size-lg' },
  ];
}
