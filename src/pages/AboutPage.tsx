import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import AboutPageView from '@/components/shared/AboutPageView';
import { useAboutPage, useHomepage, useSiteSettings } from '@/contexts/CMSContext';

export default function AboutPage() {
  const settings = useSiteSettings();
  const about = useAboutPage();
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
        aboutPage={about}
        impactStats={impactStats}
      />
      <Footer />
    </>
  );
}
