export interface CaseStudy {
  slug: string;
  title: string;
  eyebrow: string;
  shortSummary: string;
  tags: string[];
  context: string;
  approach: string;
  resolutionLabel: 'Validation' | 'Resolution' | 'Principle';
  resolution: string;
}

export interface PageVariant {
  id: string;
  eyebrow: string;
  headline: string;
  intro: string;
  caseOrder: string[];
}

export enum RecordStatus {
  Active = 1,
}

export const SETTINGS_SINGLETON_KEY = 1;

export const SITE_SETTINGS_TABLE = 'tyweb_v5_settings';

export const SITE_SETTINGS_COLUMNS =
  'contact_email, linkedin_url, github_url, resume_url, notice_enabled, notice_message, notice_dismissible, popup_enabled, popup_title, popup_message';

export interface SiteSettingsRow {
  contact_email: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  resume_url: string | null;
  notice_enabled: boolean | null;
  notice_message: string | null;
  notice_dismissible: boolean | null;
  popup_enabled: boolean | null;
  popup_title: string | null;
  popup_message: string | null;
}

export interface SiteSettings {
  contactEmail: string;
  linkedinUrl: string;
  githubUrl: string;
  resumeUrl: string;
  noticeEnabled: boolean;
  noticeMessage: string | null;
  noticeDismissible: boolean;
  popupEnabled: boolean;
  popupTitle: string | null;
  popupMessage: string | null;
}
