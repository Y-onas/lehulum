export const DEFAULT_CONTACT_PAGE_CONFIG = {
  heroImage: '/images/about-clinic.webp',
  heroTitle: '',
  heroHighlight: '',
  sectionLabel: 'Contact Us',
  heading: "Let's Start a Conversation",
  intro:
    'Reach out to our team to request outreach, explore partnership, or ask about our work across African communities. We respond within 2–3 business days.',
  infoNote:
    'For media or patient story inquiries, please include "Media" in your message so we can route it to the right team.',
} as const;

export type ContactPageConfigData = {
  [K in keyof typeof DEFAULT_CONTACT_PAGE_CONFIG]: string;
};

export function mergeContactPageConfig(raw: unknown): ContactPageConfigData {
  const parsed =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  const merged = { ...DEFAULT_CONTACT_PAGE_CONFIG } as ContactPageConfigData;
  for (const key of Object.keys(DEFAULT_CONTACT_PAGE_CONFIG) as (keyof ContactPageConfigData)[]) {
    const value = parsed[key];
    if (typeof value === 'string') {
      merged[key] = value;
    }
  }
  return merged;
}
