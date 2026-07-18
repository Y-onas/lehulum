import { query, queryOne } from '../../config/database.js';
import {
  DEFAULT_ABOUT_PAGE_CONFIG,
  mergeAboutPageConfig,
} from './about-page.defaults.js';
import {
  DEFAULT_CONTACT_PAGE_CONFIG,
  mergeContactPageConfig,
} from './contact-page.defaults.js';
import {
  DEFAULT_HOME_PAGE_CONFIG,
  mergeHomePageConfig,
} from './home-page.defaults.js';
import { invalidateExchangeRateCache } from '../payments/exchange-rate.service.js';
import {
  mergeFooterLinks,
  mergeFooterMarqueeWords,
} from './footer.defaults.js';

const DEFAULT_ABOUT = {
  tagline: 'Access to Excellence',
  motto: 'African for African',
  mission:
    'To bring specialist ENT care to underserved communities across Africa — with dignity, transparency, and medical excellence.',
  vision:
    'An Africa where no person suffers from untreated ear, nose, or throat conditions because of distance, cost, or lack of specialists.',
  aboutHistory:
    'Lehulum Pan-African Health Support was founded by African health professionals who saw how ENT conditions — especially hearing loss — go untreated in rural and peri-urban communities. What began as occasional screening trips has grown into mobile clinics, surgical camps, and training programs across multiple regions.',
  values: [
    'Patient dignity',
    'Medical integrity',
    'Community partnership',
    'Transparency',
    'Sustainable access',
  ],
};

function normalizeSettingsRow(settings: any) {
  if (!settings) return settings;
  return {
    ...settings,
    about_page_config: mergeAboutPageConfig(settings.about_page_config),
    contact_page_config: mergeContactPageConfig(settings.contact_page_config),
    home_page_config: mergeHomePageConfig(settings.home_page_config),
    footer_links: mergeFooterLinks(settings.footer_links),
    footer_marquee_words: mergeFooterMarqueeWords(settings.footer_marquee_words),
  };
}

export async function getSiteSettings() {
  let settings = await queryOne('SELECT * FROM site_settings WHERE id = $1', ['global']);

  if (!settings) {
    await query(
      `INSERT INTO site_settings
       (id, organization_name, primary_color, tagline, motto, mission_statement, vision, about_history, values, about_page_config)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        'global',
        'Lehulum Pan-African Health Support',
        '#F5C400',
        DEFAULT_ABOUT.tagline,
        DEFAULT_ABOUT.motto,
        DEFAULT_ABOUT.mission,
        DEFAULT_ABOUT.vision,
        DEFAULT_ABOUT.aboutHistory,
        DEFAULT_ABOUT.values,
        JSON.stringify(DEFAULT_ABOUT_PAGE_CONFIG),
      ]
    );

    settings = await queryOne('SELECT * FROM site_settings WHERE id = $1', ['global']);
  }

  return normalizeSettingsRow(settings);
}

export async function updateSiteSettings(data: any, updatedBy: string) {
  await getSiteSettings();

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const allowedFields = [
    'organization_name',
    'logo_media_id',
    'primary_color',
    'email',
    'phone',
    'address',
    'social_links',
    'youtube_channel',
    'footer_text',
    'footer_links',
    'footer_marquee_words',
    'seo_defaults',
    'tagline',
    'motto',
    'mission_statement',
    'vision',
    'about_history',
    'values',
    'about_page_config',
    'contact_page_config',
    'home_page_config',
    'usd_to_etb_rate',
  ];

  for (const field of allowedFields) {
    const camelField = field.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    if (data[camelField] !== undefined) {
      if (field === 'social_links' && data[camelField]) {
        fields.push(`${field} = $${paramIndex}`);
        params.push(JSON.stringify(sanitizeSocialLinksRecord(data[camelField])));
      } else if (
        [
          'social_links',
          'seo_defaults',
          'about_page_config',
          'contact_page_config',
          'home_page_config',
          'footer_links',
          'footer_marquee_words',
        ].includes(field)
      ) {
        fields.push(`${field} = $${paramIndex}`);
        params.push(JSON.stringify(data[camelField]));
      } else {
        fields.push(`${field} = $${paramIndex}`);
        params.push(data[camelField]);
      }
      paramIndex++;
    }
  }

  if (data.usdToEtbRate !== undefined) {
    fields.push(`usd_to_etb_source = $${paramIndex}`);
    params.push('manual');
    paramIndex++;

    fields.push('usd_to_etb_updated_at = CURRENT_TIMESTAMP');
  }

  if (fields.length > 0) {
    fields.push(`updated_by = $${paramIndex}`);
    params.push(updatedBy);
    paramIndex++;

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push('global');

    await query(
      `UPDATE site_settings SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
      params
    );

    if (data.usdToEtbRate !== undefined) {
      invalidateExchangeRateCache();
    }
  }

  return await getSiteSettings();
}
