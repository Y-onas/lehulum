import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import ImageUploader from '@/components/admin/ImageUploader';
import LinkedVideosEditor, {
  type LinkedVideoEntry,
  linkedVideosFromApi,
  linkedVideosToPayload,
} from '@/components/admin/LinkedVideosEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useAdminAPI } from '@/lib/api-client';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { adminDraftId } from '@/lib/admin-form-draft';
import {
  requiredField,
  positiveNumberField,
  nonNegativeNumberField,
  validateLinkedVideos,
} from '@/lib/admin-form';

interface LocationOption {
  id: string;
  name: string;
  region?: string;
  country?: string;
}

const emptyForm = {
  title: '',
  summary: '',
  description: '',
  heroImageId: '',
  heroImageUrl: '',
  locationId: '',
  goalAmount: '',
  raisedAmountManual: '0',
  currency: 'ETB',
  startDate: '',
  endDate: '',
  featured: false,
  status: 'active',
};

const defaultLinkedVideos = (): LinkedVideoEntry[] => [{ url: '', caption: '', category: '' }];

type CampaignDraftState = {
  form: typeof emptyForm;
  linkedVideos: LinkedVideoEntry[];
};

function responseItems(response: any): any[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  return [];
}

function toDateInput(value?: string | null) {
  if (!value) return '';
  return value.slice(0, 10);
}

export default function CampaignEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const api = useAdminAPI();
  const isNew = !id || id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [linkedVideos, setLinkedVideos] = useState<LinkedVideoEntry[]>(defaultLinkedVideos);
  const [baseline, setBaseline] = useState<CampaignDraftState | null>(null);
  const [dataReady, setDataReady] = useState(false);

  const draftPayload = useMemo(() => ({ form, linkedVideos }), [form, linkedVideos]);
  const applyDraft = useCallback((payload: CampaignDraftState) => {
    setForm(payload.form);
    setLinkedVideos(payload.linkedVideos);
  }, []);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: adminDraftId('campaign', id),
    data: draftPayload,
    setData: applyDraft,
    baseline,
    ready: dataReady,
  });
  const {
    fieldErrors,
    clearFieldError,
    clearAllErrors,
    setErrors,
    reportSaveError,
  } = useAdminFormErrors();

  useEffect(() => {
    setDataReady(false);
    loadLocations();
    if (!isNew && id) {
      loadCampaign(id);
      return;
    }
    const initial = { form: { ...emptyForm }, linkedVideos: defaultLinkedVideos() };
    setForm(initial.form);
    setLinkedVideos(initial.linkedVideos);
    setBaseline(initial);
    setDataReady(true);
  }, [id]);

  const loadLocations = async () => {
    try {
      const response = await api.get<any>('/locations');
      setLocations(responseItems(response));
    } catch (error: any) {
      toast.error('Failed to load locations: ' + error.message);
    }
  };

  const loadCampaign = async (campaignId: string) => {
    try {
      setLoading(true);
      const response = await api.get<any>(`/campaigns/${campaignId}`);
      const campaign = response.data;
      const loadedForm = {
        title: campaign.title || '',
        summary: campaign.summary || '',
        description: campaign.description || '',
        heroImageId: campaign.hero_image_id || '',
        heroImageUrl: campaign.hero_image_url || '',
        locationId: campaign.location_id || '',
        goalAmount: campaign.goal_amount?.toString() || '',
        raisedAmountManual: campaign.raised_amount_manual?.toString() || '0',
        currency: campaign.currency || 'ETB',
        startDate: toDateInput(campaign.start_date),
        endDate: toDateInput(campaign.end_date),
        featured: Boolean(campaign.featured),
        status: campaign.status || 'draft',
      };
      const loadedVideos = linkedVideosFromApi(campaign.videos);
      const loaded = { form: loadedForm, linkedVideos: loadedVideos };
      setForm(loadedForm);
      setLinkedVideos(loadedVideos);
      setBaseline(loaded);
      setDataReady(true);
    } catch (error: any) {
      toast.error('Failed to load campaign: ' + error.message);
      navigate('/admin/campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const errors: Record<string, string> = {};
    const titleError = requiredField(form.title, 'Title');
    if (titleError) errors.title = titleError;

    const goalError = form.goalAmount
      ? positiveNumberField(form.goalAmount, 'Goal amount')
      : null;
    if (goalError) errors.goalAmount = goalError;

    const raisedError = nonNegativeNumberField(form.raisedAmountManual, 'Raised amount');
    if (raisedError) errors.raisedAmountManual = raisedError;

    Object.assign(errors, validateLinkedVideos(linkedVideos));

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    const goalAmount = form.goalAmount ? Number(form.goalAmount) : undefined;
    const raisedAmountManual = form.raisedAmountManual ? Number(form.raisedAmountManual) : 0;

    const payload = {
      title: form.title.trim(),
      summary: form.summary || undefined,
      description: form.description || undefined,
      heroImageId: form.heroImageId || (isNew ? undefined : null),
      locationId: form.locationId || (isNew ? undefined : null),
      goalAmount,
      raisedAmountManual,
      currency: (form.currency || 'ETB').toUpperCase(),
      startDate: form.startDate || (isNew ? undefined : null),
      endDate: form.endDate || (isNew ? undefined : null),
      featured: form.featured,
      status: form.status,
      linkedVideos: linkedVideosToPayload(linkedVideos),
    };

    try {
      setSaving(true);
      clearAllErrors();
      if (isNew) {
        await api.post<any>('/campaigns', payload);
        toast.success('Campaign created successfully');
      } else {
        await api.put<any>(`/campaigns/${id}`, payload);
        toast.success('Campaign updated successfully');
      }
      clearDraft();
      navigate('/admin/campaigns');
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save campaign. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading campaign...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/campaigns')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-lg font-semibold">{isNew ? 'New Campaign' : 'Edit Campaign'}</h1>
              <p className="text-sm text-gray-500">{form.title || 'Untitled campaign'}</p>
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving} size="sm" className="bg-brand-yellow hover:bg-[#E0B000]">
            <Save size={16} className="mr-1" />
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <AdminFormDraftBanner
          className="mb-4"
          draftSavedAt={draftSavedAt}
          hasDraft={hasDraft}
          onDiscard={discardDraft}
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <FormErrorSummary errors={fieldErrors} />
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Campaign Content</h2>
              <div className="space-y-4">
                <FormField label="Title" htmlFor="title" required error={fieldErrors.title}>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => {
                      setForm({ ...form, title: e.target.value });
                      clearFieldError('title');
                    }}
                    placeholder="Mobile ENT Clinic for Rural Communities"
                    className={fieldInputClass(Boolean(fieldErrors.title), 'mt-0')}
                  />
                </FormField>
                <FormField label="Summary" htmlFor="summary" optional>
                  <Textarea
                    id="summary"
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    placeholder="Short campaign summary for cards and listings"
                    rows={3}
                    className="mt-0"
                  />
                </FormField>
                <FormField label="Description" htmlFor="description" optional>
                  <Textarea
                    id="description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Full campaign description"
                    rows={8}
                    className="mt-0"
                  />
                </FormField>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Fundraising Details</h2>
              <div className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <FormField label="Goal amount" htmlFor="goalAmount" optional error={fieldErrors.goalAmount}>
                    <Input
                      id="goalAmount"
                      type="number"
                      min="1"
                      step="0.01"
                      value={form.goalAmount}
                      onChange={(e) => {
                        setForm({ ...form, goalAmount: e.target.value });
                        clearFieldError('goalAmount');
                      }}
                      className={fieldInputClass(Boolean(fieldErrors.goalAmount), 'mt-0')}
                    />
                  </FormField>
                  <FormField label="Raised amount" htmlFor="raisedAmountManual" optional error={fieldErrors.raisedAmountManual}>
                    <Input
                      id="raisedAmountManual"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.raisedAmountManual}
                      onChange={(e) => {
                        setForm({ ...form, raisedAmountManual: e.target.value });
                        clearFieldError('raisedAmountManual');
                      }}
                      className={fieldInputClass(Boolean(fieldErrors.raisedAmountManual), 'mt-0')}
                    />
                  </FormField>
                  <FormField label="Currency" htmlFor="currency" optional>
                    <Input
                      id="currency"
                      maxLength={3}
                      value={form.currency}
                      onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
                      className="mt-0 uppercase"
                    />
                  </FormField>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={form.endDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            <LinkedVideosEditor
              value={linkedVideos}
              onChange={setLinkedVideos}
              title="Campaign Videos"
              description="YouTube and TikTok links are saved to the video library and shown on the Videos page."
            />
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Hero Image</h2>
              <ImageUploader
                value={form.heroImageId}
                currentImageUrl={form.heroImageUrl}
                onChange={(mediaId, imageUrl) => setForm({ ...form, heroImageId: mediaId, heroImageUrl: imageUrl })}
                label="Campaign Hero Image"
                folder="campaigns"
              />
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Settings</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="mt-1 w-full h-9 rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-yellow"
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    Only <span className="font-medium">Active</span> and <span className="font-medium">Completed</span> campaigns are shown on the frontend.
                  </p>
                </div>
                <div>
                  <Label htmlFor="locationId">Location</Label>
                  <select
                    id="locationId"
                    value={form.locationId}
                    onChange={(e) => setForm({ ...form, locationId: e.target.value })}
                    className="mt-1 w-full h-9 rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-yellow"
                  >
                    <option value="">No location</option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="featured">Featured</Label>
                    <p className="text-xs text-gray-500 mt-1">Show as a highlighted campaign</p>
                  </div>
                  <Switch
                    id="featured"
                    checked={form.featured}
                    onCheckedChange={(checked) => setForm({ ...form, featured: checked })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
