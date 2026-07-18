import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router';
import { ArrowLeft, ChevronRight, FileText, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminAPI } from '@/lib/api-client';
import {
  ApiValidationError,
  formatApiError,
  isValidEmail,
  mapValidationDetailsToFields,
  normalizeHttpUrl,
  validateSocialLinks,
} from '@/lib/api-errors';
import ImageUploader from '@/components/admin/ImageUploader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { parseBioSections } from '@/lib/format';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import TeamBiographyEditor from '@/components/admin/TeamBiographyEditor';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { adminDraftId } from '@/lib/admin-form-draft';

interface SocialLink {
  platform: string;
  url: string;
}

interface TeamDepartmentOption {
  id: string;
  name: string;
}

const emptyForm = {
  name: '',
  role: '',
  specialty: '',
  bio: '',
  imageId: '',
  imageUrl: '',
  email: '',
  phone: '',
  departmentId: '',
  qualifications: '',
  yearsExperience: '',
  featured: false,
  published: true,
  sortOrder: '0',
  socialLinks: [] as SocialLink[],
};

function getSocialLinks(member: any): SocialLink[] {
  const raw = member.social_links ?? member.socialLinks;

  if (Array.isArray(raw)) {
    return raw.map((link) => ({
      platform: String(link.platform || ''),
      url: String(link.url || ''),
    }));
  }

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return getSocialLinks({ social_links: parsed });
    } catch {
      return [];
    }
  }

  if (raw && typeof raw === 'object') {
    return Object.entries(raw).map(([platform, url]) => ({
      platform,
      url: String(url ?? ''),
    }));
  }

  return [];
}

export default function TeamMemberEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const api = useAdminAPI();
  const isNew = !id || id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [baseline, setBaseline] = useState<typeof emptyForm | null>(null);
  const [dataReady, setDataReady] = useState(false);
  const [departments, setDepartments] = useState<TeamDepartmentOption[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bioEditorOpen, setBioEditorOpen] = useState(false);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: adminDraftId('team-member', id),
    data: form,
    setData: setForm,
    baseline,
    ready: dataReady,
  });

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const response = await api.get<any>('/team-departments');
        const items = response.data?.items || response.data || [];
        setDepartments(items.map((item: any) => ({ id: item.id, name: item.name })));
      } catch {
        setDepartments([]);
      }
    };

    loadDepartments();
  }, []);

  useEffect(() => {
    setDataReady(false);
    if (!isNew && id) {
      loadMember(id);
      return;
    }
    const initial = { ...emptyForm, socialLinks: [] as SocialLink[] };
    setForm(initial);
    setBaseline(initial);
    setDataReady(true);
  }, [id]);

  const loadMember = async (memberId: string) => {
    try {
      setLoading(true);
      const response = await api.get<any>(`/team/${memberId}`);
      const member = response.data;
      const loaded = {
        name: member.name || '',
        role: member.role || '',
        specialty: member.specialty || '',
        bio: member.bio || '',
        imageId: member.image_id || member.imageId || '',
        imageUrl: member.image_url || member.imageUrl || '',
        email: member.email || '',
        phone: member.phone || '',
        departmentId: member.department_id || member.departmentId || '',
        qualifications: member.qualifications || '',
        yearsExperience: member.years_experience?.toString() || '',
        featured: Boolean(member.featured),
        published: member.published !== false,
        sortOrder: member.sort_order?.toString() || '0',
        socialLinks: getSocialLinks(member),
      };
      setForm(loaded);
      setBaseline(loaded);
      setDataReady(true);
    } catch (error: any) {
      toast.error('Failed to load team member: ' + error.message);
      navigate('/admin/team');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!form.name.trim()) {
      errors.name = 'Name is required.';
    }

    if (!form.email.trim()) {
      errors.email = 'Email is required.';
    } else if (!isValidEmail(form.email)) {
      errors.email = 'Enter a valid email address, e.g. name@example.org';
    }

    Object.assign(errors, validateSocialLinks(form.socialLinks));

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    const socialLinks = form.socialLinks
      .filter((link) => link.platform.trim() && link.url.trim())
      .map((link) => ({
        platform: link.platform.trim(),
        url: normalizeHttpUrl(link.url),
      }));
    const payload = {
      name: form.name.trim(),
      role: form.role || undefined,
      specialty: form.specialty || undefined,
      bio: form.bio || undefined,
      imageId: form.imageId || undefined,
      email: form.email.trim(),
      phone: form.phone.trim() ? form.phone.trim() : null,
      departmentId: form.departmentId || undefined,
      qualifications: form.qualifications || undefined,
      yearsExperience: form.yearsExperience ? parseInt(form.yearsExperience, 10) : undefined,
      featured: form.featured,
      published: form.published,
      sortOrder: form.sortOrder ? parseInt(form.sortOrder, 10) : 0,
      socialLinks,
    };

    try {
      setSaving(true);
      setFieldErrors({});
      if (isNew) {
        await api.post<any>('/team', payload);
        toast.success('Team member created successfully');
      } else {
        await api.put<any>(`/team/${id}`, payload);
        toast.success('Team member updated successfully');
      }
      clearDraft();
      navigate('/admin/team');
    } catch (error: unknown) {
      if (error instanceof ApiValidationError && error.details.length > 0) {
        setFieldErrors(mapValidationDetailsToFields(error.details));
      }
      toast.error(formatApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const addSocialLink = () => {
    setForm((current) => ({
      ...current,
      socialLinks: [...current.socialLinks, { platform: '', url: '' }],
    }));
  };

  const updateSocialLink = (index: number, field: keyof SocialLink, value: string) => {
    setForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.map((link, i) =>
        i === index ? { ...link, [field]: value } : link
      ),
    }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[`socialLinks.${index}.${field}`];
      return next;
    });
  };

  const blurSocialLinkUrl = (index: number) => {
    setForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.map((link, i) =>
        i === index ? { ...link, url: normalizeHttpUrl(link.url) } : link
      ),
    }));
  };

  const removeSocialLink = (index: number) => {
    setForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.filter((_, i) => i !== index),
    }));
  };

  const bioPreviewSections = parseBioSections(form.bio);
  const bioSectionCount = bioPreviewSections.length;
  const bioLineCount = form.bio.trim() ? form.bio.split('\n').length : 0;

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading team member...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {bioEditorOpen && (
        <TeamBiographyEditor
          bio={form.bio}
          memberName={form.name}
          onChange={(bio) => setForm((current) => ({ ...current, bio }))}
          onClose={() => setBioEditorOpen(false)}
        />
      )}

      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/team')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-lg font-semibold">{isNew ? 'New Team Member' : 'Edit Team Member'}</h1>
              <p className="text-sm text-gray-500">{form.name || 'Untitled profile'}</p>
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
        <FormErrorSummary errors={fieldErrors} className="mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Profile Information</h2>
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(e) => {
                        setForm((current) => ({ ...current, name: e.target.value }));
                        if (fieldErrors.name) {
                          setFieldErrors((current) => {
                            const next = { ...current };
                            delete next.name;
                            return next;
                          });
                        }
                      }}
                      placeholder="Dr. Selam Tadesse"
                      className={`mt-1 ${fieldErrors.name ? 'border-red-400 focus:border-red-400' : ''}`}
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <Input
                      id="role"
                      value={form.role}
                      onChange={(e) => setForm((current) => ({ ...current, role: e.target.value }))}
                      placeholder="Lead ENT Specialist"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="specialty">Specialty</Label>
                    <Input
                      id="specialty"
                      value={form.specialty}
                      onChange={(e) => setForm((current) => ({ ...current, specialty: e.target.value }))}
                      placeholder="Otology & Hearing Restoration"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="departmentId">Department</Label>
                      <Link to="/admin/team-departments" className="text-xs text-brand-yellow hover:underline">
                        Manage departments
                      </Link>
                    </div>
                    <select
                      id="departmentId"
                      value={form.departmentId}
                      onChange={(e) => setForm((current) => ({ ...current, departmentId: e.target.value }))}
                      className="mt-1 w-full h-9 rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-yellow"
                    >
                      <option value="">Select department</option>
                      {departments.map((department) => (
                        <option key={department.id} value={department.id}>{department.name}</option>
                      ))}
                    </select>
                    {departments.length === 0 && (
                      <p className="mt-1 text-xs text-gray-500">
                        No departments yet.{' '}
                        <Link to="/admin/team-departments" className="text-brand-yellow hover:underline">
                          Add one in Taxonomy
                        </Link>
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBioEditorOpen(true)}
                  className="w-full text-left rounded-lg border border-gray-200 bg-[#F4F4F2]/50 hover:border-[#F5C400]/40 hover:bg-[#F5C400]/5 transition-colors p-4 group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-gray-200 group-hover:border-[#F5C400]/30">
                        <FileText size={18} className="text-[#F5C400]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900">Biography</p>
                        {form.bio.trim() ? (
                          <>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {bioSectionCount} section{bioSectionCount === 1 ? '' : 's'} · {bioLineCount} lines
                            </p>
                            <p className="text-xs text-gray-600 mt-2 line-clamp-2 leading-relaxed">
                              {form.bio.trim().slice(0, 160)}
                              {form.bio.length > 160 ? '…' : ''}
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-gray-500 mt-0.5">
                            Click to write biography with live profile preview
                          </p>
                        )}
                      </div>
                    </div>
                    <ChevronRight
                      size={18}
                      className="shrink-0 text-gray-400 group-hover:text-[#F5C400] mt-1"
                    />
                  </div>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Contact & Credentials</h2>
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => {
                        setForm((current) => ({ ...current, email: e.target.value }));
                        if (fieldErrors.email) {
                          setFieldErrors((current) => {
                            const next = { ...current };
                            delete next.email;
                            return next;
                          });
                        }
                      }}
                      placeholder="name@example.org"
                      className={`mt-1 ${fieldErrors.email ? 'border-red-400 focus:border-red-400' : ''}`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone (optional)</Label>
                    <Input
                      id="phone"
                      value={form.phone}
                      onChange={(e) => setForm((current) => ({ ...current, phone: e.target.value }))}
                      placeholder="+251 ..."
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="qualifications">Qualifications</Label>
                    <Input
                      id="qualifications"
                      value={form.qualifications}
                      onChange={(e) => setForm((current) => ({ ...current, qualifications: e.target.value }))}
                      placeholder="M.D., F.A.C.S., ENT Fellowship"
                      className="mt-1"
                    />
                    <p className="mt-1 text-xs text-gray-500">Comma-separated. Shown as tags on the profile page.</p>
                  </div>
                  <div>
                    <Label htmlFor="yearsExperience">Years Experience</Label>
                    <Input
                      id="yearsExperience"
                      type="number"
                      min="0"
                      value={form.yearsExperience}
                      onChange={(e) => setForm((current) => ({ ...current, yearsExperience: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-semibold text-gray-700">Social Links</h2>
                <Button type="button" variant="outline" size="sm" onClick={addSocialLink}>
                  <Plus size={16} className="mr-1" />
                  Add Link
                </Button>
              </div>
              <p className="text-xs text-gray-500 mb-4">
                Each link needs a platform name and a full URL starting with <code className="text-[11px]">https://</code>.
                Placeholder values like <code className="text-[11px]">#</code> are not accepted.
              </p>
              <div className="space-y-3">
                {form.socialLinks.map((link, index) => (
                  <div key={index} className="space-y-1">
                    <div className="grid grid-cols-[140px_1fr_auto] gap-2">
                      <Input
                        value={link.platform}
                        onChange={(e) => updateSocialLink(index, 'platform', e.target.value)}
                        placeholder="LinkedIn"
                        aria-invalid={Boolean(fieldErrors[`socialLinks.${index}.platform`])}
                        className={fieldErrors[`socialLinks.${index}.platform`] ? 'border-red-400' : ''}
                      />
                      <Input
                        value={link.url}
                        onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                        onBlur={() => blurSocialLinkUrl(index)}
                        placeholder="https://linkedin.com/in/username"
                        aria-invalid={Boolean(fieldErrors[`socialLinks.${index}.url`])}
                        className={fieldErrors[`socialLinks.${index}.url`] ? 'border-red-400' : ''}
                      />
                      <Button type="button" variant="outline" size="sm" onClick={() => removeSocialLink(index)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                    {(fieldErrors[`socialLinks.${index}.platform`] || fieldErrors[`socialLinks.${index}.url`]) && (
                      <p className="text-xs text-red-600">
                        {fieldErrors[`socialLinks.${index}.platform`] || fieldErrors[`socialLinks.${index}.url`]}
                      </p>
                    )}
                  </div>
                ))}
                {form.socialLinks.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <p>No social links yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Profile Image</h2>
              <ImageUploader
                value={form.imageId}
                currentImageUrl={form.imageUrl}
                onChange={(mediaId, imageUrl) =>
                  setForm((current) => ({ ...current, imageId: mediaId, imageUrl }))
                }
                label="Profile Image"
                folder="team"
              />
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Settings</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="published">Published</Label>
                    <p className="text-xs text-gray-500 mt-1">Show publicly</p>
                  </div>
                  <Switch
                    id="published"
                    checked={form.published}
                    onCheckedChange={(checked) => setForm((current) => ({ ...current, published: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="featured">Featured</Label>
                    <p className="text-xs text-gray-500 mt-1">Prioritize this profile</p>
                  </div>
                  <Switch
                    id="featured"
                    checked={form.featured}
                    onCheckedChange={(checked) => setForm((current) => ({ ...current, featured: checked }))}
                  />
                </div>
                <div>
                  <Label htmlFor="sortOrder">Sort Order</Label>
                  <Input
                    id="sortOrder"
                    type="number"
                    min="0"
                    value={form.sortOrder}
                    onChange={(e) => setForm((current) => ({ ...current, sortOrder: e.target.value }))}
                    className="mt-1"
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
