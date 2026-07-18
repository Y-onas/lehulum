import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Plus, ArrowRight, Shield, ImageIcon, FileText, AlertTriangle, Loader2 } from 'lucide-react';
import { statusColors } from '@/data/demoData';
import { useAdminAPI } from '@/lib/api-client';
import { formatCurrency, timeAgo } from '@/lib/format';

interface StoryRow {
  id: string;
  title: string;
  status: string;
  storyTypeName?: string;
  locationName?: string;
  authorName?: string;
  publishedDate?: string;
  updatedAt: string;
  patientConsentConfirmed?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

interface CampaignRow {
  id: string;
  title: string;
  status: string;
  raised_amount?: string | number;
  raised_amount_manual?: string | number;
  currency?: string;
  package_count?: string | number;
}

interface ContactRow {
  id: string;
  status: string;
}

interface MediaRow {
  id: string;
  secure_url?: string;
  secureUrl?: string;
  url?: string;
  alt_text?: string;
}

interface AuditRow {
  id: string;
  actor_email: string;
  action: string;
  entity_type: string;
  created_at: string;
}

type StoryStatus = 'draft' | 'scheduled' | 'published' | 'archived';

const pipelineStatuses: { status: StoryStatus; label: string }[] = [
  { status: 'draft', label: 'DRAFT' },
  { status: 'scheduled', label: 'SCHEDULED' },
  { status: 'published', label: 'PUBLISHED' },
  { status: 'archived', label: 'ARCHIVED' },
];

const statusLabels: Record<string, string> = {
  draft: 'DRAFT',
  scheduled: 'SCHEDULED',
  published: 'PUBLISHED',
  archived: 'ARCHIVED',
};

function asNumber(value: unknown) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function mediaUrl(item: MediaRow) {
  return item.secure_url || item.secureUrl || item.url || '';
}

export default function Dashboard() {
  const navigate = useNavigate();
  const api = useAdminAPI();
  const [loading, setLoading] = useState(true);
  const [stories, setStories] = useState<StoryRow[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaRow[]>([]);
  const [auditLog, setAuditLog] = useState<AuditRow[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const [storiesRes, campaignsRes, contactsRes, mediaRes, auditRes] = await Promise.all([
          api.get<any>('/stories?limit=100&page=1'),
          api.get<any>('/campaigns?limit=100'),
          api.get<any>('/contact/admin/submissions?limit=100'),
          api.get<any>('/media?limit=100'),
          api.get<any>('/audit-logs?limit=6'),
        ]);

        if (cancelled) return;

        setStories(storiesRes?.data?.items || []);
        setCampaigns(Array.isArray(campaignsRes?.data) ? campaignsRes.data : []);
        setContacts(Array.isArray(contactsRes?.data) ? contactsRes.data : []);
        setMediaItems(Array.isArray(mediaRes?.data) ? mediaRes.data : []);
        setAuditLog(Array.isArray(auditRes?.data) ? auditRes.data : []);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const published = stories.filter((s) => s.status === 'published').length;
  const drafts = stories.filter((s) => s.status === 'draft').length;
  const consentPending = stories.filter(
    (s) => !s.patientConsentConfirmed && s.status !== 'archived'
  ).length;
  const activeCampaigns = campaigns.filter((c) => c.status === 'active').length;
  const totalDonations = campaigns.reduce(
    (sum, c) => {
      const derived = asNumber(c.raised_amount);
      return sum + (derived > 0 ? derived : asNumber(c.raised_amount_manual));
    },
    0
  );
  const newInquiries = contacts.filter((c) => c.status === 'new').length;

  const publishedThisWeek = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return stories.filter((s) => {
      if (s.status !== 'published' || !s.publishedDate) return false;
      return new Date(s.publishedDate).getTime() >= weekAgo;
    }).length;
  }, [stories]);

  const consentIssues = consentPending;
  const altMissing = mediaItems.filter((m) => !m.alt_text?.trim()).length;
  const seoMissing = stories.filter(
    (s) => s.status !== 'archived' && !s.seoDescription?.trim()
  ).length;
  const campaignsWithoutPackages = campaigns.filter(
    (c) => c.status === 'active' && asNumber(c.package_count) === 0
  );

  const criticalItems = useMemo(() => {
    const items: {
      id: string;
      type: 'consent' | 'alt_text' | 'seo' | 'campaign';
      message: string;
      detail: string;
      action: string;
      href: string;
    }[] = [];

    if (consentIssues > 0) {
      items.push({
        id: 'consent',
        type: 'consent',
        message: `${consentIssues} patient ${consentIssues === 1 ? 'story needs' : 'stories need'} consent confirmation`,
        detail: 'Required before publishing patient stories.',
        action: 'Resolve',
        href: '/admin/stories',
      });
    }
    if (altMissing > 0) {
      items.push({
        id: 'alt',
        type: 'alt_text',
        message: `${altMissing} uploaded ${altMissing === 1 ? 'image is' : 'images are'} missing alt text`,
        detail: 'Add alt text in the media library for accessibility.',
        action: 'Bulk edit',
        href: '/admin/media',
      });
    }
    if (seoMissing > 0) {
      items.push({
        id: 'seo',
        type: 'seo',
        message: `${seoMissing} ${seoMissing === 1 ? 'story is' : 'stories are'} missing SEO descriptions`,
        detail: 'Open the story editor and add a meta description.',
        action: 'Review',
        href: '/admin/stories',
      });
    }
    if (campaignsWithoutPackages.length > 0) {
      const first = campaignsWithoutPackages[0];
      items.push({
        id: 'campaign',
        type: 'campaign',
        message: `${campaignsWithoutPackages.length} active ${campaignsWithoutPackages.length === 1 ? 'campaign has' : 'campaigns have'} no donation package`,
        detail: first.title
          ? `${first.title} needs at least one package attached.`
          : 'Attach a donation package to active campaigns.',
        action: 'Open campaign',
        href: `/admin/campaigns/${first.id}/edit`,
      });
    }

    return items;
  }, [consentIssues, altMissing, seoMissing, campaignsWithoutPackages]);

  const recentStories = useMemo(
    () =>
      [...stories]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 6),
    [stories]
  );

  const getStoriesByStatus = (status: StoryStatus) =>
    stories.filter((s) => s.status === status);

  const totalPipeline = stories.length;

  if (loading) {
    return (
      <div className="p-4 lg:p-6 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col xl:flex-row gap-6">
        {/* Story pipeline — left panel */}
        <div className="hidden xl:block w-[260px] flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Story pipeline
            </h2>
            <span className="text-[10px] text-gray-400">{totalPipeline}</span>
          </div>
          <div className="space-y-3">
            {pipelineStatuses.map((group) => {
              const groupStories = getStoriesByStatus(group.status);
              return (
                <div key={group.status}>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-[10px] font-semibold text-gray-500 uppercase">
                      {group.label}
                    </span>
                    <span className="text-[10px] text-gray-400">({groupStories.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {groupStories.slice(0, 4).map((story) => (
                      <button
                        key={story.id}
                        type="button"
                        onClick={() => navigate(`/admin/stories/${story.id}/edit`)}
                        className="w-full text-left p-2.5 bg-white rounded-md border border-gray-100 hover:border-gray-300 transition-colors group"
                      >
                        <div className="text-[11px] font-medium text-gray-800 line-clamp-2 leading-tight">
                          {story.title}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-1">
                          {timeAgo(story.updatedAt)}
                        </div>
                      </button>
                    ))}
                    {groupStories.length === 0 && (
                      <p className="text-[10px] text-gray-400 px-1">None</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Overview
              </div>
              <h1 className="text-xl font-semibold text-gray-900">System overview</h1>
              <p className="text-[12px] text-gray-500 mt-0.5">
                Editorial pipeline, safety checks, donations, and recent activity at a glance.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/stories/new')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors"
            >
              <Plus size={14} />
              <span>New story</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {/* KPI cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
            <KPICard
              label="PUBLISHED"
              value={String(published)}
              sub={publishedThisWeek > 0 ? `+${publishedThisWeek} this week` : undefined}
            />
            <KPICard label="DRAFTS" value={String(drafts)} />
            <KPICard
              label="CONSENT"
              value={String(consentPending).padStart(2, '0')}
              sub={consentPending > 0 ? 'Requires sign-off' : undefined}
              accent={consentPending > 0}
            />
            <KPICard label="ACTIVE CAMPAIGNS" value={String(activeCampaigns)} />
            <KPICard label="DONATIONS" value={formatCurrency(totalDonations)} />
            <KPICard label="INQUIRIES" value={String(newInquiries)} />
          </div>

          {/* Critical action items */}
          <div className="bg-[#1a1a1a] rounded-lg p-4 mb-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-semibold text-white uppercase tracking-wider">
                Critical action items
              </h3>
              <span className="text-[10px] text-gray-400">{criticalItems.length} pending</span>
            </div>
            <div className="space-y-2">
              {criticalItems.map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-2.5 bg-white/5 rounded-md">
                  <div className="mt-0.5">
                    {item.type === 'consent' && <Shield size={14} className="text-gray-400" />}
                    {item.type === 'alt_text' && <ImageIcon size={14} className="text-gray-400" />}
                    {item.type === 'seo' && <FileText size={14} className="text-gray-400" />}
                    {item.type === 'campaign' && <AlertTriangle size={14} className="text-gray-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-medium text-white">{item.message}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">{item.detail}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(item.href)}
                    className="flex-shrink-0 px-3 py-1 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[11px] font-medium rounded transition-colors"
                  >
                    {item.action}
                  </button>
                </div>
              ))}
              {criticalItems.length === 0 && (
                <div className="p-4 text-center text-[12px] text-gray-400">
                  No critical action items at this time
                </div>
              )}
            </div>
          </div>

          {/* Recent stories */}
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                Recent stories
              </h3>
              <button
                type="button"
                onClick={() => navigate('/admin/stories')}
                className="flex items-center gap-1 text-[11px] text-brand-yellow hover:text-[#E0B000] font-medium"
              >
                <span>VIEW ALL</span>
                <ArrowRight size={12} />
              </button>
            </div>
            <div className="space-y-2">
              {recentStories.map((story) => {
                const sc = statusColors[story.status] || { bg: 'bg-gray-50', text: 'text-gray-500' };
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => navigate(`/admin/stories/${story.id}/edit`)}
                    className="w-full flex items-center gap-3 p-2.5 hover:bg-gray-50 rounded-md transition-colors text-left group"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-medium text-gray-800 truncate group-hover:text-[#E0B000] transition-colors">
                        {story.title}
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        {[story.storyTypeName, story.locationName, story.authorName]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </div>
                    </div>
                    <span
                      className={`flex-shrink-0 px-2 py-0.5 rounded text-[9px] font-semibold uppercase ${sc.bg} ${sc.text}`}
                    >
                      {statusLabels[story.status] || story.status}
                    </span>
                    <span className="flex-shrink-0 text-[11px] text-gray-400 w-14 text-right">
                      {timeAgo(story.updatedAt)}
                    </span>
                  </button>
                );
              })}
              {recentStories.length === 0 && (
                <div className="p-6 text-center text-[12px] text-gray-400">No stories yet</div>
              )}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="w-full xl:w-[260px] flex-shrink-0 space-y-4">
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                Recent admin activity
              </h3>
            </div>
            <div className="space-y-3">
              {auditLog.slice(0, 6).map((entry) => (
                <div key={entry.id} className="flex gap-2">
                  <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-brand-yellow flex-shrink-0" />
                  <div>
                    <div className="text-[11px] text-gray-700 leading-tight">
                      <span className="font-medium">{entry.actor_email}</span>{' '}
                      {entry.action.replace(/_/g, ' ')}{' '}
                      <span className="font-medium">{entry.entity_type.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="text-[10px] text-gray-400 mt-0.5">
                      {timeAgo(entry.created_at)}
                    </div>
                  </div>
                </div>
              ))}
              {auditLog.length === 0 && (
                <div className="text-[11px] text-gray-400">No recent activity</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/audit-log')}
              className="flex items-center gap-1 mt-3 text-[11px] text-brand-yellow hover:text-[#E0B000] font-medium"
            >
              <span>FULL AUDIT LOG</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                Media strip
              </h3>
              <button
                type="button"
                onClick={() => navigate('/admin/media')}
                className="flex items-center gap-1 text-[11px] text-brand-yellow hover:text-[#E0B000] font-medium"
              >
                <span>LIBRARY</span>
                <ArrowRight size={12} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {mediaItems.slice(0, 6).map((media) => (
                <button
                  key={media.id}
                  type="button"
                  onClick={() => navigate('/admin/media')}
                  className="aspect-square bg-gray-100 rounded border border-gray-200 overflow-hidden flex items-center justify-center hover:border-brand-yellow transition-colors"
                >
                  {mediaUrl(media) ? (
                    <img
                      src={mediaUrl(media)}
                      alt={media.alt_text || ''}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon size={16} className="text-gray-300" />
                  )}
                </button>
              ))}
              {mediaItems.length === 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/admin/media')}
                  className="col-span-3 py-6 text-[11px] text-gray-400 rounded border border-dashed border-gray-200 hover:border-brand-yellow transition-colors"
                >
                  No media uploaded yet
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`bg-white rounded-lg border ${accent ? 'border-brand-yellow/30' : 'border-gray-100'} p-3`}
    >
      <div className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
        {label}
      </div>
      <div className={`text-2xl font-semibold ${accent ? 'text-brand-black' : 'text-gray-900'}`}>
        {value}
      </div>
      {sub && (
        <div className={`text-[10px] mt-0.5 ${accent ? 'text-brand-yellow' : 'text-brand-yellow'}`}>
          {sub}
        </div>
      )}
    </div>
  );
}
