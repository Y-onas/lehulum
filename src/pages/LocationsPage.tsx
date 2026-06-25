import { Link, useParams } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import { useLocations, useCMS } from '@/contexts/CMSContext';

export default function LocationsPage() {
  const { slug } = useParams();
  const locations = useLocations();
  const { data } = useCMS();

  if (slug) {
    const loc = locations.find((l) => l.slug === slug);
    if (!loc) return null;
    const works = data.works.filter((w) => w.locationId === loc.id);
    const campaigns = data.campaigns.filter((c) => c.locationId === loc.id);
    const stories = data.articles.filter((a) => a.locationId === loc.id);
    return (
      <>
        <Navigation />
        <PageHero title={loc.name} subtitle={`${loc.region} · ${loc.description}`} />
        <PageContainer>
          {works.length > 0 && (
            <div className="mb-12">
              <h3 className="text-h3 mb-4">Projects</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {works.map((w) => (
                  <Link key={w.id} to={`/our-work/${w.slug}`} className="p-4 rounded-xl bg-[#F4F4F2] hover:bg-[#F5C400]/10">{w.title}</Link>
                ))}
              </div>
            </div>
          )}
          {campaigns.length > 0 && (
            <div className="mb-12">
              <h3 className="text-h3 mb-4">Campaigns</h3>
              {campaigns.map((c) => (
                <Link key={c.id} to={`/campaigns/${c.slug}`} className="block p-4 rounded-xl bg-[#F4F4F2] mb-2">{c.title}</Link>
              ))}
            </div>
          )}
          {stories.length > 0 && (
            <div>
              <h3 className="text-h3 mb-4">Stories</h3>
              {stories.map((a) => (
                <Link key={a.id} to={`/stories/${a.slug}`} className="block p-4 rounded-xl bg-[#F4F4F2] mb-2">{a.title}</Link>
              ))}
            </div>
          )}
        </PageContainer>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navigation />
      <PageHero title="Locations" subtitle="African towns and regions we serve" image="/images/Dawn at the Sub-Saharan Outpost Setting Up the ENT Camp.png" />
      <PageContainer>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {locations.map((l) => (
            <Link key={l.id} to={`/locations/${l.slug}`} className="p-8 rounded-3xl bg-[#050505] text-white hover:bg-[#141414] transition-colors">
              <div className="text-[#F5C400] text-sm font-semibold">{l.region}</div>
              <h3 className="text-2xl font-bold mt-2">{l.name}</h3>
              <p className="text-white/60 text-sm mt-3">{l.description}</p>
            </Link>
          ))}
        </div>
      </PageContainer>
      <Footer />
    </>
  );
}
