import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Plus, ArrowRight, Shield, ImageIcon, FileText, AlertTriangle } from 'lucide-react';
import { articles, dashboardKPIs, criticalActionItems, auditLog, statusColors } from '@/data/demoData';
import { useAdminAPI } from '@/lib/api-client';

type ArticleStatus = 'draft' | 'in_review' | 'medical_review' | 'approved' | 'scheduled' | 'published' | 'archived';

const statusLabels: Record<string, string> = {
  draft: 'DRAFT',
  in_review: 'IN REVIEW',
  medical_review: 'MEDICAL REVIEW',
  approved: 'APPROVED',
  scheduled: 'SCHEDULED',
  published: 'PUBLISHED',
  archived: 'ARCHIVED',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const api = useAdminAPI();
  const [mediaItems, setMediaItems] = useState<any[]>([]);

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    try {
      const response = await api.get<any>('/media?limit=6');
      setMediaItems(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to load dashboard media:', error);
    }
  };

  // Group articles by status for the pipeline
  const pipelineGroups = [
    { status: 'draft' as ArticleStatus, label: 'DRAFT', count: 2 },
    { status: 'in_review' as ArticleStatus, label: 'IN REVIEW', count: 2 },
    { status: 'medical_review' as ArticleStatus, label: 'MEDICAL REVIEW', count: 3 },
    { status: 'approved' as ArticleStatus, label: 'APPROVED', count: 1 },
    { status: 'scheduled' as ArticleStatus, label: 'SCHEDULED', count: 1 },
    { status: 'published' as ArticleStatus, label: 'PUBLISHED', count: 1 },
  ];

  const getArticlesByStatus = (status: ArticleStatus) =>
    articles.filter((a) => a.status === status);

  const recentArticles = articles.slice(0, 6);

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col xl:flex-row gap-6">
        {/* Article Pipeline - Left Panel */}
        <div className="hidden xl:block w-[260px] flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Article Pipeline</h2>
            <span className="text-[10px] text-gray-400">10</span>
          </div>
          <div className="space-y-3">
            {pipelineGroups.map((group) => {
              const groupArticles = getArticlesByStatus(group.status);
              return (
                <div key={group.status}>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-[10px] font-semibold text-gray-500 uppercase">
                      {group.label}
                    </span>
                    <span className="text-[10px] text-gray-400">({group.count})</span>
                  </div>
                  <div className="space-y-1.5">
                    {groupArticles.map((article) => (
                      <button
                        key={article.id}
                        onClick={() => navigate(`/admin/articles/${article.id}`)}
                        className="w-full text-left p-2.5 bg-white rounded-md border border-gray-100 hover:border-gray-300 transition-colors group"
                      >
                        <div className="text-[11px] font-medium text-gray-800 line-clamp-2 leading-tight">
                          {article.title}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-1">{article.lastUpdated}</div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Overview</div>
              <h1 className="text-xl font-semibold text-gray-900">System overview</h1>
              <p className="text-[12px] text-gray-500 mt-0.5">Editorial pipeline, safety checks, donations, and recent activity at a glance.</p>
            </div>
            <button
              onClick={() => navigate('/admin/articles/new')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors"
            >
              <Plus size={14} />
              <span>New article</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
            <KPICard label="PUBLISHED" value={String(dashboardKPIs.published.value)} sub={dashboardKPIs.published.change} />
            <KPICard label="DRAFTS" value={String(dashboardKPIs.drafts.value)} />
            <KPICard label="MED REVIEW" value={String(dashboardKPIs.medicalReview.value).padStart(2, '0')} sub={dashboardKPIs.medicalReview.change} accent />
            <KPICard label="ACTIVE CAMPAIGNS" value={String(dashboardKPIs.activeCampaigns.value)} />
            <KPICard label="DONATIONS" value={dashboardKPIs.donations.value} sub={dashboardKPIs.donations.change} />
            <KPICard label="INQUIRIES" value={String(dashboardKPIs.inquiries.value)} />
          </div>

          {/* Critical Action Items */}
          <div className="bg-[#1a1a1a] rounded-lg p-4 mb-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-semibold text-white uppercase tracking-wider">Critical Action Items</h3>
              <span className="text-[10px] text-gray-400">{criticalActionItems.length} pending</span>
            </div>
            <div className="space-y-2">
              {criticalActionItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-2.5 bg-white/5 rounded-md"
                >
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
                  <button className="flex-shrink-0 px-3 py-1 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[11px] font-medium rounded transition-colors">
                    {item.action}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Articles */}
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Recent Articles</h3>
              <button
                onClick={() => navigate('/admin/articles')}
                className="flex items-center gap-1 text-[11px] text-brand-yellow hover:text-[#E0B000] font-medium"
              >
                <span>VIEW ALL</span>
                <ArrowRight size={12} />
              </button>
            </div>
            <div className="space-y-2">
              {recentArticles.map((article) => {
                const sc = statusColors[article.status] || { bg: 'bg-gray-50', text: 'text-gray-500' };
                return (
                  <button
                    key={article.id}
                    onClick={() => navigate(`/admin/articles/${article.id}`)}
                    className="w-full flex items-center gap-3 p-2.5 hover:bg-gray-50 rounded-md transition-colors text-left group"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-medium text-gray-800 truncate group-hover:text-[#E0B000] transition-colors">
                        {article.title}
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        {article.topic} · {article.location} · {article.author}
                      </div>
                    </div>
                    <span className={`flex-shrink-0 px-2 py-0.5 rounded text-[9px] font-semibold uppercase ${sc.bg} ${sc.text}`}>
                      {statusLabels[article.status] || article.status}
                    </span>
                    <span className="flex-shrink-0 text-[11px] text-gray-400">{article.lastUpdated}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-full xl:w-[260px] flex-shrink-0 space-y-4">
          {/* Recent Admin Activity */}
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Recent Admin Activity</h3>
            </div>
            <div className="space-y-3">
              {auditLog.slice(0, 6).map((entry) => (
                <div key={entry.id} className="flex gap-2">
                  <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-brand-yellow/100 flex-shrink-0" />
                  <div>
                    <div className="text-[11px] text-gray-700 leading-tight">
                      <span className="font-medium">{entry.userName}</span>{' '}
                      {entry.action.replace('_', ' ')}{' '}
                      <span className="font-medium">{entry.entityType}</span> · {entry.details.split(' - ')[1] || entry.details}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{entry.createdAt}</div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => navigate('/admin/audit-log')}
              className="flex items-center gap-1 mt-3 text-[11px] text-brand-yellow hover:text-[#E0B000] font-medium"
            >
              <span>FULL AUDIT LOG</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {/* Media Strip */}
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Media Strip</h3>
              <button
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
                  onClick={() => navigate('/admin/media')}
                  className="aspect-square bg-gray-100 rounded border border-gray-200 overflow-hidden flex items-center justify-center hover:border-brand-yellow transition-colors"
                >
                  {media.secure_url || media.url ? (
                    <img src={media.secure_url || media.url} alt={media.alt_text || ''} className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon size={16} className="text-gray-300" />
                  )}
                </button>
              ))}
              {mediaItems.length === 0 && (
                <button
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

function KPICard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`bg-white rounded-lg border ${accent ? 'border-brand-yellow/30' : 'border-gray-100'} p-3`}>
      <div className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{label}</div>
      <div className={`text-2xl font-semibold ${accent ? 'text-brand-black' : 'text-gray-900'}`}>{value}</div>
      {sub && (
        <div className={`text-[10px] mt-0.5 ${accent ? 'text-brand-yellow' : 'text-brand-yellow'}`}>{sub}</div>
      )}
    </div>
  );
}
