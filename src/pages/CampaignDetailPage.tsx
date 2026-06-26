import { useParams, Link } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
} from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import Breadcrumb from '@/components/shared/Breadcrumb';
import { PageContainer } from '@/components/shared/PageHero';
import OptimizedImage from '@/components/shared/OptimizedImage';
import SocialShareButtons from '@/components/shared/SocialShareButtons';
import { Progress } from '@/components/ui/progress';
import { useCMS, useDonationPackages } from '@/contexts/CMSContext';

function formatDate(value?: string) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function CampaignDetailPage() {
  const { slug } = useParams();
  const { data } = useCMS();
  const packages = useDonationPackages();
  const campaign = data.campaigns.find((c) => c.slug === slug);

  if (!campaign) {
    return (
      <>
        <Navigation />
        <PageContainer>
          <div className="text-center py-20">
            <p className="text-h3 mb-4">Campaign not found</p>
            <Link to="/campaigns" className="text-[#F5C400] font-medium inline-flex items-center gap-2">
              <ArrowLeft size={16} /> Back to Campaigns
            </Link>
          </div>
        </PageContainer>
        <Footer />
      </>
    );
  }

  const location = data.locations.find((l) => l.id === campaign.locationId);
  const goal = campaign.goalAmount || 0;
  const raised = campaign.raisedAmount || 0;
  const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  const linkedPackages = packages.filter((p) => campaign.donationPackageIds.includes(p.id));
  const startLabel = formatDate(campaign.startDate);
  const endLabel = formatDate(campaign.endDate);
  const timeline = startLabel
    ? endLabel
      ? `${startLabel} – ${endLabel}`
      : `${startLabel} – Ongoing`
    : null;

  return (
    <>
      <Navigation />

      {/* Hero */}
      <div className="relative min-h-[55vh] md:min-h-[60vh] bg-[#050505] flex flex-col justify-end">
        <OptimizedImage
          src={campaign.heroImage || '/images/cause-1.jpg'}
          alt={campaign.title}
          width={1920}
          priority
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/50 to-[#050505]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-[#050505]/35" />

        <div className="relative z-10 w-full section-container pt-28 pb-10 md:pb-12 text-left">
          <Link
            to="/campaigns"
            className="inline-flex self-start items-center gap-2 text-white/70 hover:text-white transition-colors text-sm mb-5"
          >
            <ArrowLeft size={16} /> Back to Campaigns
          </Link>

          <div className="w-full max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {campaign.campaignType && (
              <span className="px-3 py-1 rounded-full bg-[#F5C400] text-black text-xs font-semibold uppercase tracking-wide">
                {campaign.campaignType}
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium backdrop-blur border border-white/15">
              {campaign.completed ? 'Completed' : campaign.active ? 'Active' : 'Draft'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-bold text-white max-w-4xl leading-tight tracking-tight">
            {campaign.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-5 text-white/80 text-sm">
            {location && (
              <span className="inline-flex items-center gap-2">
                <MapPin size={16} className="text-[#F5C400]" />
                {location.name}{location.region ? `, ${location.region}` : ''}
              </span>
            )}
            {timeline && (
              <span className="inline-flex items-center gap-2">
                <Calendar size={16} className="text-[#F5C400]" />
                {timeline}
              </span>
            )}
          </div>

          <Link
            to={`/donate?campaign=${campaign.slug}`}
            className="btn-primary inline-flex mt-8"
          >
            Donate to This Campaign
            <ArrowRight className="arrow-icon" size={18} />
          </Link>
          </div>
        </div>

        {/* Funding strip */}
        <div className="relative z-10 border-t border-white/10 bg-[#050505]/70 backdrop-blur-md">
          <div className="section-container py-6 md:py-7">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-6 md:gap-10 md:items-center">
              <div>
                <div className="flex justify-between text-sm text-white/70 mb-2">
                  <span className="font-semibold text-white">
                    {campaign.currency} {raised.toLocaleString()} raised
                  </span>
                  <span>
                    of {campaign.currency} {goal.toLocaleString()}
                  </span>
                </div>
                <Progress value={pct} className="h-2.5 bg-white/10" />
              </div>
              <div className="text-center md:text-left">
                <div className="text-2xl md:text-3xl font-bold text-[#F5C400]">{pct}%</div>
                <div className="text-xs text-white/50 uppercase tracking-wide">Funded</div>
              </div>
              <div className="text-center md:text-left">
                <div className="text-2xl md:text-3xl font-bold text-white">
                  {campaign.currency} {Math.max(0, goal - raised).toLocaleString()}
                </div>
                <div className="text-xs text-white/50 uppercase tracking-wide">To Goal</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PageContainer>
        <Breadcrumb items={[{ label: 'Campaigns', href: '/campaigns' }, { label: campaign.title }]} />

        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-end mb-6">
              <SocialShareButtons
                url={`/campaigns/${campaign.slug}`}
                title={campaign.title}
                description={campaign.summary || campaign.description}
              />
            </div>
            <p className="text-lg leading-relaxed mb-8">
              {campaign.description || campaign.summary}
            </p>
            {campaign.campaignUpdates.length > 0 && (
              <div className="mt-12">
                <h3 className="text-h3 mb-6">Campaign Updates</h3>
                <div className="space-y-6">
                  {campaign.campaignUpdates.map((u) => (
                    <div key={u.id} className="border-l-2 border-[#F5C400] pl-6">
                      <div className="text-sm text-[#F5C400] font-semibold">
                        {new Date(u.date).toLocaleDateString()}
                      </div>
                      <h4 className="font-bold text-lg">{u.title}</h4>
                      <p className="text-[#333333]">{u.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="bg-[#F4F4F2] rounded-3xl p-8 h-fit sticky top-28">
            <Progress value={pct} className="h-3 mb-4" />
            <div className="flex justify-between text-sm mb-2">
              <span className="font-bold">{campaign.currency} {raised.toLocaleString()}</span>
              <span className="text-[#333333]">of {campaign.currency} {goal.toLocaleString()}</span>
            </div>
            <p className="text-2xl font-bold text-[#F5C400] mb-6">{pct}% funded</p>
            <Link to={`/donate?campaign=${campaign.slug}`} className="btn-primary w-full justify-center mb-4">
              Donate to This Campaign
            </Link>
            {linkedPackages.map((p) => (
              <div key={p.id} className="mt-4 p-4 bg-white rounded-xl">
                <div className="font-semibold">{p.title}</div>
                <div className="text-[#F5C400] font-bold">${p.amount}</div>
              </div>
            ))}
          </div>
        </div>
      </PageContainer>
      <Footer />
    </>
  );
}
