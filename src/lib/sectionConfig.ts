export type SectionKey = 'telehealth' | 'research';

export interface SectionConfig {
  key: SectionKey;
  label: string;
  title: string;
  subtitle: string;
  publicPath: string;
  adminPath: string;
  apiPath: string;
  videoCategory: string;
  heroImage: string;
}

export const SECTIONS: Record<SectionKey, SectionConfig> = {
  telehealth: {
    key: 'telehealth',
    label: 'Tele Health',
    title: 'Tele Health',
    subtitle: 'Virtual consultations, remote care, and telehealth outreach across Africa.',
    publicPath: '/telehealth',
    adminPath: '/admin/telehealth',
    apiPath: '/tele-health',
    videoCategory: 'tele health',
    heroImage: '/images/hero-home.jpg',
  },
  research: {
    key: 'research',
    label: 'Research',
    title: 'Research',
    subtitle: 'Field research, program evaluation, and evidence from our ENT outreach work.',
    publicPath: '/research',
    adminPath: '/admin/research',
    apiPath: '/research',
    videoCategory: 'research',
    heroImage: '/images/about-clinic.png',
  },
};

export function getSectionVideos(section: SectionKey, videos: { category?: string }[]) {
  const category = SECTIONS[section].videoCategory;
  return videos.filter((video) => video.category?.toLowerCase() === category);
}
