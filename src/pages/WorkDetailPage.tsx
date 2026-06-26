import { useParams, Link } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Activity,
  Calendar,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  Stethoscope,
  Users,
} from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import Breadcrumb from '@/components/shared/Breadcrumb';
import VideoCard from '@/components/shared/VideoCard';
import { PageContainer } from '@/components/shared/PageHero';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { useCMS } from '@/contexts/CMSContext';

function formatDate(value?: string) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function WorkDetailPage() {
  const { slug } = useParams();
  const { data } = useCMS();
  const work = data.works.find((w) => w.slug === slug);

  if (!work) {
    return (
      <>
        <Navigation />
        <PageContainer>
          <div className="text-center py-20">
            <p className="text-h3 mb-4">Project not found</p>
            <Link to="/our-work" className="text-[#F5C400] font-medium inline-flex items-center gap-2">
              <ArrowLeft size={16} /> Back to Our Work
            </Link>
          </div>
        </PageContainer>
        <Footer />
      </>
    );
  }

  const relatedStories = data.articles.filter((a) => work.relatedStoryIds.includes(a.id));
  const relatedVideos = data.videos.filter((v) => work.relatedVideoIds.includes(v.id));
  const relatedCampaign = work.relatedCampaignId
    ? data.campaigns.find((c) => c.id === work.relatedCampaignId)
    : null;

  const started = formatDate(work.dateStarted);
  const completed = formatDate(work.dateCompleted);
  const dateRange = started
    ? completed
      ? `${started} – ${completed}`
      : `${started} – Ongoing`
    : null;

  const stats = [
    { label: 'Patients Screened', value: work.patientsScreened, icon: Users },
    { label: 'Consultations', value: work.consultationsCompleted, icon: Stethoscope },
    { label: 'Referrals', value: work.referralsMade, icon: ArrowRight },
    { label: 'Procedures', value: work.proceduresSupported, icon: Activity },
  ].filter((s) => Number(s.value) > 0);

  return (
    <>
      <Navigation />

      {/* Hero */}
      <div className="relative h-[60vh] min-h-[420px] bg-[#050505]">
        <OptimizedImage src={work.heroImage} alt={work.title} width={1920} priority className="w-full h-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0">
          <div className="section-container pb-12">
            <Link
              to="/our-work"
              className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm mb-5"
            >
              <ArrowLeft size={16} /> Back to Our Work
            </Link>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3 py-1 rounded-full bg-[#F5C400] text-black text-xs font-semibold uppercase tracking-wide">
                {work.projectType}
              </span>
              {work.status === 'published' && (
                <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium backdrop-blur">
                  {completed ? 'Completed' : 'Active'}
                </span>
              )}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white max-w-4xl leading-tight">{work.title}</h1>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-5 text-white/80 text-sm">
              {(work.town || work.region) && (
                <span className="inline-flex items-center gap-2">
                  <MapPin size={16} className="text-[#F5C400]" />
                  {[work.town, work.region].filter(Boolean).join(', ')}
                </span>
              )}
              {dateRange && (
                <span className="inline-flex items-center gap-2">
                  <Calendar size={16} className="text-[#F5C400]" />
                  {dateRange}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      {stats.length > 0 && (
        <div className="bg-[#050505]">
          <div className="section-container">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10 border-t border-white/10">
              {stats.map((s) => (
                <div key={s.label} className="py-8 px-4 text-center">
                  <s.icon size={20} className="mx-auto text-[#F5C400] mb-3" />
                  <div className="text-2xl md:text-3xl font-bold text-white">
                    {Number(s.value).toLocaleString()}
                  </div>
                  <div className="text-xs md:text-sm text-white/50 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Body */}
      <div className="section-container py-16 md:py-20">
        <Breadcrumb items={[{ label: 'Our Work', href: '/our-work' }, { label: work.title }]} />

        <div className="grid lg:grid-cols-[1fr_340px] gap-10 lg:gap-16">
          {/* Main content */}
          <div className="min-w-0">
            {work.summary && (
              <p className="text-xl md:text-2xl font-medium leading-relaxed text-black mb-8">{work.summary}</p>
            )}

            {work.description && (
              <div className="prose-content text-lg leading-relaxed text-[#333] space-y-5">
                {work.description.split('\n').filter(Boolean).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}

            {work.servicesProvided.length > 0 && (
              <div className="mt-12">
                <h3 className="text-h3 mb-5">Services Provided</h3>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {work.servicesProvided.map((s) => (
                    <li key={s} className="flex items-center gap-3 text-[#333]">
                      <CheckCircle2 size={18} className="text-[#F5C400] shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {work.gallery.length > 0 && (
              <div className="mt-12">
                <h3 className="text-h3 mb-5">Gallery</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {work.gallery.map((img, i) => (
                    <OptimizedImage
                      key={i}
                      src={img}
                      alt=""
                      width={600}
                      className="rounded-2xl w-full h-44 object-cover hover:opacity-90 transition-opacity"
                    />
                  ))}
                </div>
              </div>
            )}

            {relatedVideos.length > 0 && (
              <div className="mt-12">
                <h3 className="text-h3 mb-5">Videos</h3>
                <div className="grid sm:grid-cols-2 gap-6">
                  {relatedVideos.map((video) => (
                    <VideoCard key={video.id} video={video} />
                  ))}
                </div>
              </div>
            )}

            {relatedStories.length > 0 && (
              <div className="mt-16">
                <h3 className="text-h3 mb-6">Related Stories</h3>
                <div className="grid sm:grid-cols-2 gap-6">
                  {relatedStories.map((a) => (
                    <Link
                      key={a.id}
                      to={`/stories/${a.slug}`}
                      className="group bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden hover:shadow-lg transition-shadow"
                    >
                      <div className="h-40 overflow-hidden">
                        <OptimizedImage
                          src={a.cardImage || a.heroImage}
                          alt=""
                          width={600}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-5">
                        <h4 className="font-semibold leading-snug line-clamp-2 group-hover:text-[#F5C400] transition-colors">
                          {a.title}
                        </h4>
                        <p className="text-sm text-[#333333] mt-2 line-clamp-2">{a.excerpt}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky sidebar */}
          <aside className="lg:sticky lg:top-24 h-fit space-y-6">
            <div className="bg-[#F4F4F2] rounded-3xl p-7">
              <h3 className="font-bold text-lg mb-5">Project Details</h3>
              <ul className="space-y-5 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="text-[#F5C400] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase tracking-wide text-[#333333] mb-0.5">Location</div>
                    <div className="text-black font-medium">
                      {[work.town, work.region].filter(Boolean).join(', ') || 'Multiple regions'}
                    </div>
                  </div>
                </li>
                {dateRange && (
                  <li className="flex items-start gap-3">
                    <Calendar size={18} className="text-[#F5C400] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs uppercase tracking-wide text-[#333333] mb-0.5">Timeline</div>
                      <div className="text-black font-medium">{dateRange}</div>
                    </div>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <Activity size={18} className="text-[#F5C400] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase tracking-wide text-[#333333] mb-0.5">Program</div>
                    <div className="text-black font-medium">{work.projectType}</div>
                  </div>
                </li>
                {work.partners.length > 0 && (
                  <li className="flex items-start gap-3">
                    <HeartHandshake size={18} className="text-[#F5C400] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs uppercase tracking-wide text-[#333333] mb-0.5">Partners</div>
                      <div className="text-black font-medium">{work.partners.join(', ')}</div>
                    </div>
                  </li>
                )}
              </ul>
            </div>

            <div className="bg-[#050505] rounded-3xl p-7 text-white">
              <h3 className="font-bold text-lg mb-2">Support this work</h3>
              <p className="text-white/70 text-sm mb-5">
                Help us bring specialist care to more communities across Africa.
              </p>
              <Link
                to={relatedCampaign ? `/campaigns/${relatedCampaign.slug}` : '/donate'}
                className="btn-primary w-full justify-center"
              >
                {relatedCampaign ? 'View Campaign' : 'Donate Now'}
                <ArrowRight size={16} />
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </>
  );
}
