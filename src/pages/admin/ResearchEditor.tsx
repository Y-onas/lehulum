import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Save, ArrowLeft } from 'lucide-react';
import { useAdminAPI } from '@/lib/api-client';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import ImageUploader from '@/components/admin/ImageUploader';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { requiredField } from '@/lib/admin-form';
import { inferPublicationSource } from '@/lib/research';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface TeamMemberOption {
  id: string;
  name: string;
  role?: string;
}

interface ResearchForm {
  title: string;
  publicationUrl: string;
  publicationSource: string;
  previewImageId: string;
  previewImageUrl: string;
  publishedDate: string;
  teamMemberIds: string[];
  status: 'draft' | 'published' | 'archived';
}

const EMPTY_FORM: ResearchForm = {
  title: '',
  publicationUrl: '',
  publicationSource: '',
  previewImageId: '',
  previewImageUrl: '',
  publishedDate: '',
  teamMemberIds: [],
  status: 'draft',
};

function mapApiToForm(data: any): ResearchForm {
  return {
    title: data.title || '',
    publicationUrl: data.publicationUrl || '',
    publicationSource: data.publicationSource || inferPublicationSource(data.publicationUrl),
    previewImageId: '',
    previewImageUrl: data.previewImageUrl || '',
    publishedDate: data.publishedDate ? String(data.publishedDate).slice(0, 10) : '',
    teamMemberIds: data.teamMemberIds || data.teamMembers?.map((m: any) => m.id) || [],
    status: data.status || 'draft',
  };
}

export default function ResearchEditor() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const api = useAdminAPI();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMemberOption[]>([]);
  const [form, setForm] = useState<ResearchForm>(EMPTY_FORM);
  const [baseline, setBaseline] = useState<ResearchForm | null>(null);

  const { fieldErrors, clearFieldError, clearAllErrors, setErrors, reportSaveError } =
    useAdminFormErrors();

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: isNew ? 'research:new' : `research:${id}`,
    data: form,
    setData: setForm,
    baseline,
    ready: !loading && baseline !== null,
  });

  useEffect(() => {
    loadTeamMembers();
  }, []);

  useEffect(() => {
    if (!isNew && id) {
      loadPost(id);
    } else {
      setBaseline(EMPTY_FORM);
    }
  }, [id, isNew]);

  const loadTeamMembers = async () => {
    try {
      const response = await api.get<any>('/team');
      const items = response.data?.items || response.data || [];
      setTeamMembers(
        items
          .filter((member: any) => member.published !== false)
          .map((member: any) => ({
            id: member.id,
            name: member.name,
            role: member.role,
          }))
      );
    } catch (error: any) {
      toast.error('Failed to load team members: ' + error.message);
    }
  };

  const loadPost = async (postId: string) => {
    try {
      setLoading(true);
      const response = await api.get<any>(`/research/${postId}`);
      const mapped = mapApiToForm(response.data);
      setForm(mapped);
      setBaseline(mapped);
    } catch (error: any) {
      toast.error('Failed to load research: ' + error.message);
      navigate('/admin/research');
    } finally {
      setLoading(false);
    }
  };

  const toggleTeamMember = (memberId: string) => {
    setForm((current) => ({
      ...current,
      teamMemberIds: current.teamMemberIds.includes(memberId)
        ? current.teamMemberIds.filter((id) => id !== memberId)
        : [...current.teamMemberIds, memberId],
    }));
    clearFieldError('teamMemberIds');
  };

  const handlePublicationUrlChange = (value: string) => {
    setForm((current) => ({
      ...current,
      publicationUrl: value,
      publicationSource: current.publicationSource || inferPublicationSource(value),
    }));
    clearFieldError('publicationUrl');
  };

  const handleSave = async () => {
    const errors: Record<string, string> = {};
    const titleError = requiredField(form.title, 'Title');
    if (titleError) errors.title = titleError;

    if (form.teamMemberIds.length === 0) {
      errors.teamMemberIds = 'Select at least one team member';
    }

    if (form.status === 'published') {
      if (!form.publicationUrl.trim()) {
        errors.publicationUrl = 'Publication link is required to publish research';
      }
    }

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
        publicationUrl: form.publicationUrl.trim(),
        publicationSource: form.publicationSource.trim() || inferPublicationSource(form.publicationUrl),
        previewImageUrl: form.previewImageUrl.trim() || '',
        publishedDate: form.publishedDate || undefined,
        teamMemberIds: form.teamMemberIds,
        status: form.status,
      };

      if (isNew) {
        await api.post<any>('/research', payload);
        toast.success('Research created successfully');
      } else {
        await api.put<any>(`/research/${id}`, payload);
        toast.success('Research updated successfully');
      }

      clearDraft();
      navigate('/admin/research');
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save research. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const selectedMembers = useMemo(
    () => teamMembers.filter((member) => form.teamMemberIds.includes(member.id)),
    [teamMembers, form.teamMemberIds]
  );

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading research...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-3xl">
      <PageHeader
        title={isNew ? 'Add Research' : 'Edit Research'}
        subtitle="Add a publication title and external link. Full papers are not hosted on this site."
      />

      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate('/admin/research')}
          className="inline-flex items-center gap-1.5 text-[12px] text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={14} />
          Back to Research
        </button>
      </div>

      <AdminFormDraftBanner draftSavedAt={draftSavedAt} hasDraft={hasDraft} onDiscard={discardDraft} />
      <FormErrorSummary errors={fieldErrors} />

      <div className="space-y-6 bg-white rounded-lg border border-gray-200 p-6">
        <FormField label="Title" htmlFor="title" required error={fieldErrors.title}>
          <Input
            id="title"
            value={form.title}
            onChange={(e) => {
              setForm({ ...form, title: e.target.value });
              clearFieldError('title');
            }}
            placeholder="(PDF) Stereoacuity Among Patients with Refractive Error at University of Gondar..."
            className={fieldInputClass(Boolean(fieldErrors.title), 'mt-0')}
          />
        </FormField>

        <FormField
          label="Publication Link"
          htmlFor="publicationUrl"
          required={form.status === 'published'}
          error={fieldErrors.publicationUrl}
        >
          <Input
            id="publicationUrl"
            type="url"
            value={form.publicationUrl}
            onChange={(e) => handlePublicationUrlChange(e.target.value)}
            placeholder="https://www.researchgate.net/publication/..."
            className={fieldInputClass(Boolean(fieldErrors.publicationUrl), 'mt-0')}
          />
        </FormField>

        <FormField label="Thumbnail image" htmlFor="previewImage" optional>
          <p className="text-xs text-gray-500 mb-3">
            Optional. Upload a cover image manually for sites like ResearchGate that block automatic
            previews. If you add an image here, the system will not fetch one from the publication link.
          </p>
          <ImageUploader
            value={form.previewImageId}
            currentImageUrl={form.previewImageUrl || undefined}
            onChange={(mediaId, imageUrl) => {
              setForm((current) => ({
                ...current,
                previewImageId: mediaId,
                previewImageUrl: imageUrl,
              }));
            }}
            label="Research thumbnail"
            folder="research-previews"
          />
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Publication Source" htmlFor="publicationSource" optional>
            <Input
              id="publicationSource"
              value={form.publicationSource}
              onChange={(e) => setForm({ ...form, publicationSource: e.target.value })}
              placeholder="ResearchGate"
              className="mt-0"
            />
          </FormField>

          <FormField label="Publication Date" htmlFor="publishedDate" optional>
            <Input
              id="publishedDate"
              type="date"
              value={form.publishedDate}
              onChange={(e) => setForm({ ...form, publishedDate: e.target.value })}
              className="mt-0"
            />
          </FormField>
        </div>

        <FormField
          label="Team Members"
          htmlFor="teamMemberIds"
          required
          error={fieldErrors.teamMemberIds}
        >
          <p className="text-xs text-gray-500 mb-3">
            Select the team member(s) who authored or co-authored this research.
          </p>
          <div className="max-h-56 overflow-y-auto rounded-md border border-gray-200 divide-y divide-gray-100">
            {teamMembers.length === 0 ? (
              <p className="p-4 text-sm text-gray-400">No team members available.</p>
            ) : (
              teamMembers.map((member) => (
                <label
                  key={member.id}
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={form.teamMemberIds.includes(member.id)}
                    onChange={() => toggleTeamMember(member.id)}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-800">
                    {member.name}
                    {member.role ? <span className="text-gray-400"> · {member.role}</span> : null}
                  </span>
                </label>
              ))
            )}
          </div>
          {selectedMembers.length > 0 && (
            <p className="mt-2 text-xs text-gray-500">
              Selected: {selectedMembers.map((member) => member.name).join(', ')}
            </p>
          )}
        </FormField>

        <FormField label="Status" htmlFor="status" required>
          <Select
            value={form.status}
            onValueChange={(value: ResearchForm['status']) => setForm({ ...form, status: value })}
          >
            <SelectTrigger id="status" className="mt-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={() => navigate('/admin/research')} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
            <Save size={16} className="mr-1" />
            {saving ? 'Saving...' : isNew ? 'Create Research' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
