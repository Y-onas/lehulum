import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { DollarSign, Edit, ImageIcon, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { useAdminAPI } from '@/lib/api-client';
import { useConfirm } from '@/components/admin/shared/ConfirmProvider';

interface CampaignRow {
  id: string;
  title: string;
  slug: string;
  summary?: string;
  description?: string;
  status: 'draft' | 'active' | 'completed' | 'archived';
  hero_image_url?: string;
  location_name?: string;
  goal_amount?: string | number;
  raised_amount?: string | number;
  raised_amount_manual?: string | number;
  currency?: string;
  featured?: boolean;
  package_count?: string | number;
  created_at?: string;
}

const statusClass: Record<string, string> = {
  draft: 'bg-gray-50 text-gray-600',
  active: 'bg-brand-yellow/10 text-brand-black',
  completed: 'bg-blue-50 text-blue-700',
  archived: 'bg-stone-100 text-stone-600',
};

function asNumber(value: unknown) {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
}

function formatMoney(value: unknown, currency = 'ETB') {
  return `${currency} ${asNumber(value).toLocaleString()}`;
}

export default function Campaigns() {
  const navigate = useNavigate();
  const api = useAdminAPI();
  const confirm = useConfirm();
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const response = await api.get<{ data: CampaignRow[] }>('/campaigns?limit=100');
      setCampaigns(Array.isArray(response.data) ? response.data : []);
    } catch (error: any) {
      toast.error('Failed to load campaigns: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return campaigns.filter((campaign) => {
      const matchesSearch =
        !query ||
        (campaign.title || '').toLowerCase().includes(query) ||
        (campaign.summary || '').toLowerCase().includes(query) ||
        (campaign.location_name || '').toLowerCase().includes(query);
      const matchesFilter = filter === 'all' || campaign.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [campaigns, filter, search]);

  const handleDelete = async (campaign: CampaignRow) => {
    const ok = await confirm({
      title: 'Delete campaign?',
      description: `This will permanently delete "${campaign.title}". This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    });
    if (!ok) return;

    try {
      setDeletingId(campaign.id);
      await api.delete(`/campaigns/${campaign.id}`);
      setCampaigns((current) => current.filter((item) => item.id !== campaign.id));
      toast.success('Campaign deleted');
    } catch (error: any) {
      toast.error('Failed to delete campaign: ' + error.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Campaigns"
        subtitle="Manage fundraising campaigns and donation drives"
        action={
          <Button
            size="sm"
            onClick={() => navigate('/admin/campaigns/new')}
            className="bg-brand-yellow hover:bg-[#E0B000]"
          >
            <Plus size={14} className="mr-1" />
            New Campaign
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
        <div className="relative w-full sm:w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaigns..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-gray-500">Loading campaigns...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-200 bg-white py-16 text-center">
          <p className="text-sm font-medium text-gray-700">No campaigns found</p>
          <p className="mt-1 text-xs text-gray-500">Create a campaign to see it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((campaign) => {
            const raised = asNumber(campaign.raised_amount ?? campaign.raised_amount_manual);
            const goal = asNumber(campaign.goal_amount);
            const percent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
            const packageCount = asNumber(campaign.package_count);

            return (
              <div
                key={campaign.id}
                className="bg-white rounded-lg border border-gray-100 overflow-hidden hover:border-gray-200 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/admin/campaigns/${campaign.id}/edit`)}
                  className="block w-full h-36 bg-gray-100 text-left overflow-hidden"
                >
                  {campaign.hero_image_url ? (
                    <img src={campaign.hero_image_url} alt={campaign.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-400">
                      <ImageIcon size={28} />
                    </div>
                  )}
                </button>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/campaigns/${campaign.id}/edit`)}
                      className="text-left"
                    >
                      <h3 className="text-[13px] font-semibold text-gray-800 line-clamp-2">{campaign.title}</h3>
                    </button>
                    <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-semibold ${statusClass[campaign.status] || statusClass.draft}`}>
                      {campaign.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                    {campaign.summary || campaign.description || 'No summary yet.'}
                  </p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-gray-500">{formatMoney(raised, campaign.currency)} via Chapa</span>
                      <span className="text-gray-700 font-medium">{percent}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-yellow/100 rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1">
                      Goal: {formatMoney(goal, campaign.currency)}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1">
                        <DollarSign size={10} />
                        {packageCount} packages
                      </span>
                      {campaign.location_name && <span>{campaign.location_name}</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/admin/campaigns/${campaign.id}/edit`)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit size={14} />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={deletingId === campaign.id}
                        onClick={() => handleDelete(campaign)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
