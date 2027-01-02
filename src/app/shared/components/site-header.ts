import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { APP_CONFIG, TIME_APP_URL, UI_COPY } from '../../app.constants';
import { BlogService } from '../../core/services/blog.service';
import { ThemeService } from '../../core/services/theme.service';

const MS_PER_MINUTE = 60_000;
const PAD_WIDTH = 2;

function padTwo(value: number): string {
  return String(value).padStart(PAD_WIDTH, '0');
}

function formatDateTime(date: Date): string {
  const year = date.getFullYear();
  const month = padTwo(date.getMonth() + 1);
  const day = padTwo(date.getDate());
  const hours = padTwo(date.getHours());
  const minutes = padTwo(date.getMinutes());
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly blogService = inject(BlogService);
  private timerId: ReturnType<typeof setTimeout> | null = null;

  readonly theme = inject(ThemeService);
  readonly appConfig = APP_CONFIG;
  readonly uiCopy = UI_COPY;
  readonly timeUrl = TIME_APP_URL;

  readonly currentDateTime = signal('');
  readonly currentDateTimeIso = signal('');

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  private readonly currentPath = computed(() => this.currentUrl().split(/[?#]/)[0] || '/');

  readonly isHome = computed(() => this.currentPath() === '/');

  readonly activeNav = computed(() => {
    const path = this.currentPath();
    if (path === '/') return 'home';
    if (path.startsWith('/apps')) return 'apps';
    if (path.startsWith('/work') || path.startsWith('/case/')) return 'work';
    if (path.startsWith('/blog')) return 'blog';
    if (path.startsWith('/contact')) return 'contact';
    return '';
  });

  constructor() {
    afterNextRender(() => {
      this.startClock();
    });

    this.destroyRef.onDestroy(() => {
      if (this.timerId !== null) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
    });
  }

  prefetchBlog(): void {
    this.blogService.prefetchPosts();
  }

  private startClock(): void {
    const tick = (): void => {
      const now = new Date();
      this.currentDateTime.set(formatDateTime(now));
      this.currentDateTimeIso.set(now.toISOString());

      const msUntilNextMinute = MS_PER_MINUTE - (now.getTime() % MS_PER_MINUTE);
      this.timerId = setTimeout(tick, msUntilNextMinute);
    };

    tick();
  }
}
