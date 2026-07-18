import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { contentStore } from '@/data/store';
import { resolveHomepage } from '@/lib/homepageDefaults';
import { resolveAboutPage } from '@/lib/aboutPageDefaults';
import { SECTIONS, getSectionVideos, type SectionKey } from '@/lib/sectionConfig';
import type { CMSData, SectionPost } from '@/types/content';

interface CMSContextValue {
  data: CMSData;
  loading: boolean;
  refresh: () => void;
  store: typeof contentStore;
}

const CMSContext = createContext<CMSContextValue | null>(null);

export function CMSProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CMSData>(contentStore.getData());
  const [loading, setLoading] = useState(true);

  const refresh = () => setData(contentStore.getData());

  useEffect(() => {
    const unsub = contentStore.subscribe(refresh);

    let syncInFlight: Promise<boolean> | null = null;

    const syncFromApi = () => {
      if (syncInFlight) return;

      syncInFlight = contentStore.fetchFromApi().finally(() => {
        syncInFlight = null;
        setLoading(false);
      });
    };

    syncFromApi();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFromApi();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      unsub();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const value = useMemo(
    () => ({ data, loading, refresh, store: contentStore }),
    [data, loading],
  );

  return <CMSContext.Provider value={value}>{children}</CMSContext.Provider>;
}

export function useCMS() {
  const ctx = useContext(CMSContext);
  if (!ctx) throw new Error('useCMS must be used within CMSProvider');
  return ctx;
}

export function useSiteSettings() {
  const { data } = useCMS();
  return data.siteSettings;
}

export function useAboutPage() {
  const { data } = useCMS();
  return useMemo(
    () => resolveAboutPage(data.siteSettings, data.homepage),
    [data.siteSettings, data.homepage]
  );
}

export function useHomepage() {
  const { data } = useCMS();
  return useMemo(
    () => resolveHomepage(data.homepage, data.siteSettings, data.works, data.articles),
    [data.homepage, data.siteSettings, data.works, data.articles]
  );
}

export function useArticles(publishedOnly = true) {
  const { data } = useCMS();
  const articles = data.articles;
  return publishedOnly ? articles.filter((a) => a.published) : articles;
}

export function useSectionPosts(section: SectionKey, publishedOnly = true): SectionPost[] {
  const { data } = useCMS();
  const posts = section === 'telehealth' ? data.teleHealthPosts : data.researchPosts;
  return publishedOnly ? posts.filter((post) => post.published) : posts;
}

export function useTeleHealthPosts(publishedOnly = true) {
  return useSectionPosts('telehealth', publishedOnly);
}

export function useResearchPosts(publishedOnly = true) {
  return useSectionPosts('research', publishedOnly);
}

export function useSectionVideos(section: SectionKey) {
  const { data } = useCMS();
  return getSectionVideos(section, data.videos);
}

export function useWorks(publishedOnly = true) {
  const { data } = useCMS();
  return publishedOnly ? data.works.filter((w) => w.published) : data.works;
}

export function useCampaigns(publishedOnly = true) {
  const { data } = useCMS();
  return publishedOnly ? data.campaigns.filter((c) => c.published) : data.campaigns;
}

export function useVideos(publishedOnly = true) {
  const { data } = useCMS();
  return publishedOnly ? data.videos.filter((v) => v.published) : data.videos;
}

export function useTeamMembers(publishedOnly = true) {
  const { data } = useCMS();
  return publishedOnly ? data.teamMembers.filter((t) => t.published) : data.teamMembers;
}

export function useTeamDepartments() {
  const { data } = useCMS();
  return data.teamDepartments;
}

export function useTopics() {
  const { data } = useCMS();
  return data.topics;
}

export function useLocations() {
  const { data } = useCMS();
  return data.locations;
}

export function useDonationPackages(activeOnly = true) {
  const { data } = useCMS();
  return activeOnly ? data.donationPackages.filter((d) => d.active) : data.donationPackages;
}

export { SECTIONS };
