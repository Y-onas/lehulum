import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, ImageIcon, MapPin, Search, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { useAdminAPI } from '@/lib/api-client';
import { useConfirm } from '@/components/admin/shared/ConfirmProvider';

interface WorkRow {
  id: string;
  title: string;
  slug: string;
  summary?: string;
  description?: string;
  status: 'active' | 'completed' | 'paused' | 'archived';
  hero_image_url?: string;
  location_name?: string;
  location_region?: string;
  location_country?: string;
  date_started?: string;
  date_completed?: string;
  patients_screened?: string | number;
  consultations_completed?: string | number;
  referrals_made?: string | number;
  procedures_supported?: string | number;
  featured?: boolean;
}

const statusClass: Record<string, string> = {
  active: 'bg-brand-yellow/10 text-brand-black',
  completed: 'bg-blue-50 text-blue-700',
  paused: 'bg-amber-50 text-amber-700',
  archived: 'bg-stone-100 text-stone-600',
};

function asNumber(value: unknown) {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
}

function formatDate(value?: string) {
  if (!value) return 'No date';
  return new Date(value).toLocaleDateString();
}

export default function Works() {
  const navigate = useNavigate();
  const api = useAdminAPI();
  const confirm = useConfirm();
  const [works, setWorks] = useState<WorkRow[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadWorks();
  }, []);

  const loadWorks = async () => {
    try {
      setLoading(true);
      const response = await api.get<{ data: WorkRow[] }>('/works?limit=100');
      setWorks(Array.isArray(response.data) ? response.data : []);
    } catch (error: any) {
      toast.error('Failed to load works: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return works.filter((work) => {
      const matchesSearch =
        !query ||
        (work.title || '').toLowerCase().includes(query) ||
        (work.summary || '').toLowerCase().includes(query) ||
        (work.location_name || '').toLowerCase().includes(query);
      const matchesFilter = filter === 'all' || work.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [filter, search, works]);

  const handleDelete = async (work: WorkRow) => {
    const ok = await confirm({
      title: 'Delete work?',
      description: `This will permanently delete "${work.title}". This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    });
    if (!ok) return;

    try {
      setDeletingId(work.id);
      await api.delete(`/works/${work.id}`);
      setWorks((current) => current.filter((item) => item.id !== work.id));
      toast.success('Work deleted');
    } catch (error: any) {
      toast.error('Failed to delete work: ' + error.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Works / Missions"
        subtitle="Manage program work, outreach missions, and field activities"
        action={
          <Button
            type="button"
            onClick={() => navigate('/admin/works/new')}
            size="sm"
            className="bg-brand-yellow hover:bg-[#E0B000]"
          >
            New Work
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
            placeholder="Search works or locations..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="paused">Paused</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-gray-500">Loading works...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-200 bg-white py-16 text-center">
          <p className="text-sm font-medium text-gray-700">No works found</p>
          <p className="mt-1 text-xs text-gray-500">Works and missions will appear here from the database.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((work) => (
            <div
              key={work.id}
              onClick={() => navigate(`/admin/works/${work.id}/edit`)}
              className="bg-white rounded-lg border border-gray-100 overflow-hidden hover:border-gray-200 transition-colors cursor-pointer"
            >
              <div className="grid sm:grid-cols-[180px_1fr]">
                <div className="h-40 sm:h-full bg-gray-100">
                  {work.hero_image_url ? (
                    <img src={work.hero_image_url} alt={work.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-400">
                      <ImageIcon size={28} />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[13px] font-semibold text-gray-800 line-clamp-2">{work.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={11} />
                          {work.location_name || 'No location'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={11} />
                          {formatDate(work.date_started)}
                        </span>
                      </div>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-semibold ${statusClass[work.status] || statusClass.active}`}>
                      {work.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-2 line-clamp-2">
                    {work.summary || work.description || 'No summary yet.'}
                  </p>
                  <div className="grid grid-cols-2 gap-2 mt-4 text-[11px]">
                    <div className="rounded-md bg-gray-50 p-2">
                      <div className="text-gray-400">Screened</div>
                      <div className="font-semibold text-gray-800">{asNumber(work.patients_screened).toLocaleString()}</div>
                    </div>
                    <div className="rounded-md bg-gray-50 p-2">
                      <div className="text-gray-400">Consultations</div>
                      <div className="font-semibold text-gray-800">{asNumber(work.consultations_completed).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                      <Activity size={11} />
                      {asNumber(work.procedures_supported).toLocaleString()} procedures supported
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/admin/works/${work.id}/edit`);
                        }}
                        className="h-8 px-3 text-xs"
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={deletingId === work.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(work);
                        }}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
