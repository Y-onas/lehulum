import { resolveCmsImage } from '@/lib/cmsImage';
import type { ContactPageConfig } from '@/types/content';

export const DEFAULT_CONTACT_PAGE_CONFIG: ContactPageConfig = {
  heroImage: '/images/about-clinic.webp',
  heroTitle: '',
  heroHighlight: '',
  sectionLabel: 'Contact Us',
  heading: "Let's Start a Conversation",
  intro:
    'Reach out to our team to request outreach, explore partnership, or ask about our work across African communities. We respond within 2–3 business days.',
  infoNote:
    'For media or patient story inquiries, please include "Media" in your message so we can route it to the right team.',
};

export function mergeContactPageConfig(raw?: Partial<ContactPageConfig> | null): ContactPageConfig {
  const parsed = raw && typeof raw === 'object' ? raw : {};
  const merged = { ...DEFAULT_CONTACT_PAGE_CONFIG };
  for (const key of Object.keys(DEFAULT_CONTACT_PAGE_CONFIG) as (keyof ContactPageConfig)[]) {
    const value = parsed[key];
    if (typeof value === 'string') {
      merged[key] = value;
    }
  }
  return merged;
}

export function resolveContactHeroImage(contactPage: ContactPageConfig): string {
  return resolveCmsImage(contactPage.heroImage, DEFAULT_CONTACT_PAGE_CONFIG.heroImage);
}

export function resolveContactHeroTitle(
  orgName: string,
  contactPage: ContactPageConfig
): string | { prefix: string; highlight: string } {
  if (contactPage.heroTitle.trim()) return contactPage.heroTitle.trim();
  const highlight =
    contactPage.heroHighlight.trim() || orgName.split(' ')[0] || orgName || 'Us';
  return { prefix: 'Contact with', highlight };
}
