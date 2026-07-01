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
  validateLinkedVideos,
} from '@/lib/admin-form';

interface LocationOption {
  id: string;
  name: string;
}

const emptyForm = {
  title: '',
  projectType: '',
  summary: '',
  description: '',
  heroImageId: '',
  heroImageUrl: '',
  locationId: '',
  dateStarted: '',
  dateCompleted: '',
  servicesProvidedText: '',
  patientsScreened: '0',
  consultationsCompleted: '0',
  referralsMade: '0',
  proceduresSupported: '0',
  featured: false,
  status: 'active',
};

const defaultLinkedVideos = (): LinkedVideoEntry[] => [{ url: '', caption: '', category: '' }];

type WorkDraftState = {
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

function toNumber(value: string) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function WorkEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const api = useAdminAPI();
  const isNew = !id || id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [linkedVideos, setLinkedVideos] = useState<LinkedVideoEntry[]>(defaultLinkedVideos);
  const [baseline, setBaseline] = useState<WorkDraftState | null>(null);
  const [dataReady, setDataReady] = useState(false);

  const draftPayload = useMemo(() => ({ form, linkedVideos }), [form, linkedVideos]);
  const applyDraft = useCallback((payload: WorkDraftState) => {
    setForm(payload.form);
    setLinkedVideos(payload.linkedVideos);
  }, []);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: adminDraftId('work', id),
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
      loadWork(id);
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

  const loadWork = async (workId: string) => {
    try {
      setLoading(true);
      const response = await api.get<any>(`/works/${workId}`);
      const work = response.data;
      const services = Array.isArray(work.services_provided)
        ? work.services_provided
        : Array.isArray(work.servicesProvided)
          ? work.servicesProvided
          : [];

      const loadedForm = {
        title: work.title || '',
        projectType: work.project_type || work.projectType || '',
        summary: work.summary || '',
        description: work.description || '',
        heroImageId: work.hero_image_id || '',
        heroImageUrl: work.hero_image_url || '',
        locationId: work.location_id || '',
        dateStarted: toDateInput(work.date_started),
        dateCompleted: toDateInput(work.date_completed),
        servicesProvidedText: services.join('\n'),
        patientsScreened: String(work.patients_screened ?? 0),
        consultationsCompleted: String(work.consultations_completed ?? 0),
        referralsMade: String(work.referrals_made ?? 0),
        proceduresSupported: String(work.procedures_supported ?? 0),
        featured: Boolean(work.featured),
        status: work.status || 'active',
      };
      const loadedVideos = linkedVideosFromApi(work.videos);
      const loaded = { form: loadedForm, linkedVideos: loadedVideos };
      setForm(loadedForm);
      setLinkedVideos(loadedVideos);
      setBaseline(loaded);
      setDataReady(true);
    } catch (error: any) {
      toast.error('Failed to load work: ' + error.message);
      navigate('/admin/works');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const errors: Record<string, string> = {};
    const titleError = requiredField(form.title, 'Title');
    if (titleError) errors.title = titleError;
    Object.assign(errors, validateLinkedVideos(linkedVideos));

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    const servicesProvided = form.servicesProvidedText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      projectType: form.projectType.trim() || 'Mission',
      summary: form.summary.trim() || undefined,
      description: form.description.trim() || undefined,
      heroImageId: form.heroImageId || (isNew ? undefined : null),
      locationId: form.locationId || (isNew ? undefined : null),
      dateStarted: form.dateStarted || (isNew ? undefined : null),
      dateCompleted: form.dateCompleted || (isNew ? undefined : null),
      servicesProvided,
      patientsScreened: toNumber(form.patientsScreened),
      consultationsCompleted: toNumber(form.consultationsCompleted),
      referralsMade: toNumber(form.referralsMade),
      proceduresSupported: toNumber(form.proceduresSupported),
      featured: form.featured,
      status: form.status,
      linkedVideos: linkedVideosToPayload(linkedVideos),
    };

    try {
      setSaving(true);
      clearAllErrors();
      if (isNew) {
        await api.post<any>('/works', payload);
        toast.success('Work created successfully');
      } else {
        await api.put<any>(`/works/${id}`, payload);
        toast.success('Work updated successfully');
      }
      clearDraft();
      navigate('/admin/works');
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save work. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading work...</p>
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
              onClick={() => navigate('/admin/works')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-lg font-semibold">{isNew ? 'New Work / Program' : 'Edit Work / Program'}</h1>
              <p className="text-sm text-gray-500">{form.title || 'Untitled work'}</p>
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
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Program Content</h2>
              <div className="space-y-4">
                <FormField label="Title" htmlFor="title" required error={fieldErrors.title}>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => {
                      setForm({ ...form, title: e.target.value });
                      clearFieldError('title');
                    }}
                    placeholder="Healthcare Access"
                    className={fieldInputClass(Boolean(fieldErrors.title), 'mt-0')}
                  />
                </FormField>
                <FormField label="Program type" htmlFor="projectType" optional>
                  <Input
                    id="projectType"
                    value={form.projectType}
                    onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                    placeholder="Emergency Health Relief"
                    className="mt-0"
                  />
                </FormField>
                <FormField label="Summary" htmlFor="summary" optional hint="Short summary used in homepage cards.">
                  <Textarea
                    id="summary"
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    placeholder="Short summary used in homepage cards."
                    rows={3}
                    className="mt-0"
                  />
                </FormField>
                <FormField label="Detailed description" htmlFor="description" optional>
                  <Textarea
                    id="description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Full explanation shown in the work detail page."
                    rows={8}
                    className="mt-0"
                  />
                </FormField>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Impact Metrics</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="patientsScreened">Patients Screened</Label>
                  <Input id="patientsScreened" type="number" min="0" value={form.patientsScreened} onChange={(e) => setForm({ ...form, patientsScreened: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="consultationsCompleted">Consultations Completed</Label>
                  <Input id="consultationsCompleted" type="number" min="0" value={form.consultationsCompleted} onChange={(e) => setForm({ ...form, consultationsCompleted: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="referralsMade">Referrals Made</Label>
                  <Input id="referralsMade" type="number" min="0" value={form.referralsMade} onChange={(e) => setForm({ ...form, referralsMade: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="proceduresSupported">Procedures Supported</Label>
                  <Input id="proceduresSupported" type="number" min="0" value={form.proceduresSupported} onChange={(e) => setForm({ ...form, proceduresSupported: e.target.value })} className="mt-1" />
                </div>
              </div>
            </div>

            <LinkedVideosEditor
              value={linkedVideos}
              onChange={setLinkedVideos}
              title="Program Videos"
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
                label="Work Hero Image"
                folder="works"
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
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="paused">Paused</option>
                    <option value="archived">Archived</option>
                  </select>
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
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dateStarted">Start Date</Label>
                    <Input id="dateStarted" type="date" value={form.dateStarted} onChange={(e) => setForm({ ...form, dateStarted: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="dateCompleted">End Date</Label>
                    <Input id="dateCompleted" type="date" value={form.dateCompleted} onChange={(e) => setForm({ ...form, dateCompleted: e.target.value })} className="mt-1" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="featured">Featured on Home</Label>
                    <p className="text-xs text-gray-500 mt-1">Used in the “Programs” section.</p>
                  </div>
                  <Switch id="featured" checked={form.featured} onCheckedChange={(checked) => setForm({ ...form, featured: checked })} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Services Provided</h2>
              <Textarea
                value={form.servicesProvidedText}
                onChange={(e) => setForm({ ...form, servicesProvidedText: e.target.value })}
                placeholder={`One service per line\nHearing screening\nENT consultation\nReferral support`}
                rows={8}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

