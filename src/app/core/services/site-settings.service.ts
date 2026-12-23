import { Injectable, inject, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import {
  RecordStatus,
  SETTINGS_SINGLETON_KEY,
  SITE_SETTINGS_COLUMNS,
  SITE_SETTINGS_TABLE,
  SiteSettings,
  SiteSettingsRow,
} from '../models/site.models';

const SETTINGS_FETCH_TIMEOUT_MS = 4000;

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
  public readonly settings = signal<SiteSettings>(DEFAULT_SETTINGS);

  async initializeSettings(): Promise<void> {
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
        return;
      }

      this.settings.set({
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
      });
    } catch (e) {
      console.warn('Exception fetching settings, using defaults.', e);
    } finally {
      clearTimeout(timer);
    }
  }
}
