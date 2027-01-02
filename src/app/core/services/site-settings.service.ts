import { Injectable, PLATFORM_ID, TransferState, inject, makeStateKey, signal } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { SupabaseService } from './supabase.service';
import {
  RecordStatus,
  SETTINGS_SINGLETON_KEY,
  SITE_SETTINGS_COLUMNS,
  SITE_SETTINGS_TABLE,
  SiteSettings,
  SiteSettingsRow,
} from '../models/site.models';

export type SettingsLoadStatus = 'loading' | 'loaded' | 'fallback';

const SETTINGS_FETCH_TIMEOUT_MS = 4000;
const SITE_SETTINGS_STATE_KEY = makeStateKey<SiteSettings>('tyweb_v5_settings');

const DEFAULT_SETTINGS: SiteSettings = {
  contactEmail: '',
  linkedinUrl: '',
  githubUrl: '',
  resumeUrl: '',
  noticeEnabled: false,
  noticeMessage: null,
  noticeDismissible: true,
  popupEnabled: false,
  popupTitle: null,
  popupMessage: null,
};

@Injectable({ providedIn: 'root' })
export class SiteSettingsService {
  private readonly supabase = inject(SupabaseService).client;
  private readonly transferState = inject(TransferState);
  private readonly platformId = inject(PLATFORM_ID);
  private pendingFetch: Promise<void> | null = null;

  public readonly settings = signal<SiteSettings>(DEFAULT_SETTINGS);
  public readonly status = signal<SettingsLoadStatus>('loading');

  initializeSettings(): Promise<void> {
    if (!isPlatformServer(this.platformId) && this.transferState.hasKey(SITE_SETTINGS_STATE_KEY)) {
      const transferred = this.transferState.get(SITE_SETTINGS_STATE_KEY, DEFAULT_SETTINGS);
      this.transferState.remove(SITE_SETTINGS_STATE_KEY);
      this.settings.set(transferred);
      this.status.set('loaded');
      // Refresh in the background without flashing empty defaults on failure.
      void this.fetchSettings(true);
      return Promise.resolve();
    }

    return this.fetchSettings(false);
  }

  private fetchSettings(isBackgroundRefresh: boolean): Promise<void> {
    if (this.pendingFetch) {
      return this.pendingFetch;
    }

    const request = this.runFetch(isBackgroundRefresh).finally(() => {
      this.pendingFetch = null;
    });
    this.pendingFetch = request;
    return request;
  }

  private async runFetch(isBackgroundRefresh: boolean): Promise<void> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SETTINGS_FETCH_TIMEOUT_MS);

    try {
      const { data, error } = await this.supabase
        .from(SITE_SETTINGS_TABLE)
        .select(SITE_SETTINGS_COLUMNS)
        .eq('singleton_key', SETTINGS_SINGLETON_KEY)
        .eq('status', RecordStatus.Active)
        .is('deleted_at', null)
        .abortSignal(controller.signal)
        .maybeSingle<SiteSettingsRow>();

      if (error || !data) {
        console.warn('Settings query failed or no record found. Using defaults.');
        if (!isBackgroundRefresh && this.status() === 'loading') {
          this.status.set('fallback');
        }
        return;
      }

      const next: SiteSettings = {
        contactEmail: data.contact_email || DEFAULT_SETTINGS.contactEmail,
        linkedinUrl: data.linkedin_url || DEFAULT_SETTINGS.linkedinUrl,
        githubUrl: data.github_url || DEFAULT_SETTINGS.githubUrl,
        resumeUrl: data.resume_url || DEFAULT_SETTINGS.resumeUrl,
        noticeEnabled: data.notice_enabled || false,
        noticeMessage: data.notice_message || null,
        noticeDismissible: data.notice_dismissible !== false,
        popupEnabled: data.popup_enabled || false,
        popupTitle: data.popup_title || null,
        popupMessage: data.popup_message || null,
      };

      this.settings.set(next);
      this.status.set('loaded');

      if (isPlatformServer(this.platformId)) {
        this.transferState.set(SITE_SETTINGS_STATE_KEY, next);
      }
    } catch (e) {
      console.warn('Exception fetching settings, using defaults.', e);
      if (!isBackgroundRefresh && this.status() === 'loading') {
        this.status.set('fallback');
      }
    } finally {
      clearTimeout(timer);
    }
  }
}
