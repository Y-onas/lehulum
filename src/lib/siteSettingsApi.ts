import type { FooterLinkRow } from '@/lib/footerDefaults';
import type { HomePageImagesConfig } from '@/types/content';

/** Snake_case fields returned by GET /site-settings. */
export interface SiteSettingsApiData {
  footer_text?: string | null;
  footer_links?: FooterLinkRow[] | null;
  footer_marquee_words?: string[] | null;
  social_links?: Record<string, string> | string | null;
  home_page_config?: Partial<HomePageImagesConfig> | null;
}

export interface SiteSettingsGetResponse {
  success: boolean;
  data: SiteSettingsApiData;
}

export interface SiteSettingsFooterPatch {
  footerText: string;
  footerLinks: FooterLinkRow[];
  footerMarqueeWords: string[];
}

export interface SiteSettingsSocialPatch {
  socialLinks: Record<string, string>;
}

export interface SiteSettingsHomePagePatch {
  homePageConfig: HomePageImagesConfig;
}
