import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Gift } from 'lucide-react';
import { useAdminAPI } from '@/lib/api-client';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { requiredField } from '@/lib/admin-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface DonationPackageRow {
  id: string;
  title: string;
  slug: string;
  amount: number | string;
  currency: string;
  description?: string;
  what_it_covers?: string;
  icon?: string;
  linked_campaign_id?: string;
  campaign_title?: string;
  active: boolean;
  sort_order?: number;
}

interface CampaignOption {
  id: string;
  title: string;
}

const EMPTY_FORM = {
  title: '',
  amount: '',
  currency: 'USD',
  description: '',
  whatItCovers: '',
  icon: '',
  linkedCampaignId: '',
  active: true,
  sortOrder: 0,
};

function formatAmount(amount: number | string, currency: string) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function parseWhatItCoversText(value?: string) {
  if (!value?.trim()) return '';
  return value.split('\n').map((line) => line.trim()).filter(Boolean).join('\n');
}

export default function DonationPackages() {
  const api = useAdminAPI();
  const [packages, setPackages] = useState<DonationPackageRow[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<DonationPackageRow | null>(null);
  const [deletingPackage, setDeletingPackage] = useState<DonationPackageRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const { fieldErrors, clearFieldError, clearAllErrors, setErrors, reportSaveError } =
    useAdminFormErrors();

  const dialogBaseline = useMemo(() => {
    if (!dialogOpen) return null;
    if (editingPackage) {
      return {
        title: editingPackage.title,
        amount: String(editingPackage.amount ?? ''),
        currency: editingPackage.currency || 'USD',
        description: editingPackage.description || '',
        whatItCovers: parseWhatItCoversText(editingPackage.what_it_covers),
        icon: editingPackage.icon || '',
        linkedCampaignId: editingPackage.linked_campaign_id || '',
        active: editingPackage.active !== false,
        sortOrder: editingPackage.sort_order ?? 0,
      };
    }
    return { ...EMPTY_FORM, sortOrder: packages.length };
  }, [dialogOpen, editingPackage, packages.length]);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: editingPackage ? `donation-package:${editingPackage.id}` : 'donation-package:new',
    data: form,
    setData: setForm,
    baseline: dialogBaseline,
    ready: dialogOpen && dialogBaseline !== null,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [packagesRes, campaignsRes] = await Promise.all([
        api.get<any>('/donation-packages/manage'),
        api.get<any>('/campaigns?limit=100'),
      ]);
      setPackages(packagesRes.data?.items || packagesRes.data || []);
      const campaignRows = campaignsRes.data || [];
      setCampaigns(
        campaignRows.map((c: any) => ({
          id: c.id,
          title: c.title,
        }))
      );
    } catch (error: any) {
      toast.error('Failed to load donation packages: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingPackage(null);
    setForm({ ...EMPTY_FORM, sortOrder: packages.length });
    clearAllErrors();
    setDialogOpen(true);
  };

  const handleEdit = (pkg: DonationPackageRow) => {
    setEditingPackage(pkg);
    setForm({
      title: pkg.title,
      amount: String(pkg.amount ?? ''),
      currency: pkg.currency || 'USD',
      description: pkg.description || '',
      whatItCovers: parseWhatItCoversText(pkg.what_it_covers),
      icon: pkg.icon || '',
      linkedCampaignId: pkg.linked_campaign_id || '',
      active: pkg.active !== false,
      sortOrder: pkg.sort_order ?? 0,
    });
    clearAllErrors();
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const titleError = requiredField(form.title, 'Title');
    const amountValue = Number(form.amount);
    const amountError = !form.amount.trim()
      ? 'Amount is required'
      : !Number.isFinite(amountValue) || amountValue <= 0
        ? 'Amount must be a positive number'
        : undefined;

    const errors: Record<string, string> = {};
    if (titleError) errors.title = titleError;
    if (amountError) errors.amount = amountError;

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();
      const payload = {
        title: form.title.trim(),
        amount: amountValue,
        currency: form.currency.trim().toUpperCase() || 'USD',
        description: form.description.trim() || undefined,
        whatItCovers: form.whatItCovers.trim() || undefined,
        icon: form.icon.trim() || undefined,
        linkedCampaignId: form.linkedCampaignId || undefined,
        active: form.active,
        sortOrder: form.sortOrder,
      };

      if (editingPackage) {
        await api.patch<any>(`/donation-packages/${editingPackage.id}`, payload);
        toast.success('Donation package updated');
      } else {
        await api.post<any>('/donation-packages', payload);
        toast.success('Donation package created');
      }
      setDialogOpen(false);
      clearDraft();
      loadData();
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save donation package. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingPackage) return;

    try {
      await api.delete<any>(`/donation-packages/${deletingPackage.id}`);
      toast.success('Donation package deleted');
      setDeleteDialogOpen(false);
      setDeletingPackage(null);
      loadData();
    } catch (error: any) {
      toast.error('Failed to delete: ' + error.message);
    }
  };

  const openDeleteDialog = (pkg: DonationPackageRow) => {
    setDeletingPackage(pkg);
    setDeleteDialogOpen(true);
  };

  const filteredPackages = packages.filter((pkg) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      pkg.title.toLowerCase().includes(q) ||
      (pkg.description || '').toLowerCase().includes(q) ||
      (pkg.what_it_covers || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading donation packages...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Donation Packages"
        subtitle="Manage donation tiers — each package funds a specific part of patient care"
        action={
          <Button onClick={handleCreate} className="bg-brand-yellow hover:bg-[#E0B000] text-brand-black">
            <Plus size={14} className="mr-1.5" />
            Create package
          </Button>
        }
      />

      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search packages..."
          className="w-full max-w-sm px-3 py-2 bg-white border border-gray-200 rounded-md text-sm outline-none focus:border-brand-yellow"
        />
      </div>

      {filteredPackages.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-gray-400">
          <Gift size={48} className="mx-auto mb-2 opacity-20" />
          <p>No donation packages found</p>
          {search && <p className="text-xs mt-1">Try adjusting your search</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-lg border border-gray-100 p-4 hover:border-gray-200 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-800">{pkg.title}</h3>
                  <div className="text-xl font-bold text-gray-900 mt-1">
                    {formatAmount(pkg.amount, pkg.currency)}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleEdit(pkg)}
                    className="p-1.5 text-gray-400 hover:text-brand-yellow hover:bg-brand-yellow/10 rounded transition-colors"
                    title="Edit package"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => openDeleteDialog(pkg)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Delete package"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {pkg.description && (
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">{pkg.description}</p>
              )}

              {pkg.what_it_covers && (
                <ul className="text-[11px] text-gray-500 mt-2 space-y-0.5 list-disc list-inside">
                  {pkg.what_it_covers.split('\n').filter(Boolean).slice(0, 3).map((item) => (
                    <li key={item} className="truncate">{item.trim()}</li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span
                  className={`text-[9px] px-2 py-0.5 rounded uppercase font-semibold ${
                    pkg.active
                      ? 'bg-brand-yellow/10 text-brand-black'
                      : 'bg-gray-50 text-gray-500'
                  }`}
                >
                  {pkg.active ? 'Active' : 'Inactive'}
                </span>
                {pkg.campaign_title && (
                  <span className="text-[9px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded uppercase font-semibold truncate max-w-[140px]">
                    {pkg.campaign_title}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPackage ? 'Edit package' : 'Create package'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <AdminFormDraftBanner
              draftSavedAt={draftSavedAt}
              hasDraft={hasDraft}
              onDiscard={discardDraft}
            />
            <FormErrorSummary errors={fieldErrors} />

            <FormField label="Title" required error={fieldErrors.title}>
              <Input
                value={form.title}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, title: e.target.value }));
                  clearFieldError('title');
                }}
                className={fieldInputClass(fieldErrors.title)}
                placeholder="Full Medical Care for One Person"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Amount" required error={fieldErrors.amount}>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, amount: e.target.value }));
                    clearFieldError('amount');
                  }}
                  className={fieldInputClass(fieldErrors.amount)}
                  placeholder="1600"
                />
              </FormField>
              <FormField label="Currency">
                <Input
                  value={form.currency}
                  onChange={(e) => setForm((prev) => ({ ...prev, currency: e.target.value }))}
                  className={fieldInputClass()}
                  placeholder="USD"
                  maxLength={3}
                />
              </FormField>
            </div>

            <FormField label="Description">
              <Textarea
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
                placeholder="What this donation funds..."
              />
            </FormField>

            <FormField label="What it covers" hint="One item per line">
              <Textarea
                value={form.whatItCovers}
                onChange={(e) => setForm((prev) => ({ ...prev, whatItCovers: e.target.value }))}
                rows={4}
                placeholder={'Specialist consultation\nSurgery or procedure\nMedications\nFollow-up care'}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Icon" hint="Optional icon name">
                <Input
                  value={form.icon}
                  onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                  className={fieldInputClass()}
                  placeholder="shield"
                />
              </FormField>
              <FormField label="Sort order">
                <Input
                  type="number"
                  min="0"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) || 0 }))
                  }
                  className={fieldInputClass()}
                />
              </FormField>
            </div>

            <FormField label="Linked campaign">
              <select
                value={form.linkedCampaignId}
                onChange={(e) => setForm((prev) => ({ ...prev, linkedCampaignId: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md text-sm outline-none focus:border-brand-yellow"
              >
                <option value="">None</option>
                {campaigns.map((campaign) => (
                  <option key={campaign.id} value={campaign.id}>
                    {campaign.title}
                  </option>
                ))}
              </select>
            </FormField>

            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                className="rounded border-gray-300"
              />
              Active (visible on donate page)
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-brand-yellow hover:bg-[#E0B000] text-brand-black"
            >
              {saving ? 'Saving...' : editingPackage ? 'Update package' : 'Create package'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete donation package?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &ldquo;{deletingPackage?.title}&rdquo;. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
