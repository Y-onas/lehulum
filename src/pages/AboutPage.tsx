import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import AboutPageView from '@/components/shared/AboutPageView';
import { useHomepage, useSiteSettings } from '@/contexts/CMSContext';

export default function AboutPage() {
  const settings = useSiteSettings();
  const hp = useHomepage();
  const impactStats = hp.impactStats?.slice(0, 3) || [];

  return (
    <>
      <Navigation />
      <AboutPageView
        orgName={settings.orgName}
        motto={settings.motto}
        tagline={settings.tagline}
        mission={settings.mission}
        vision={settings.vision}
        aboutHistory={settings.aboutHistory}
        values={settings.values}
        aboutPage={settings.aboutPage}
        impactStats={impactStats}
      />
      <Footer />
    </>
  );
}
