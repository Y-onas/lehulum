import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Save, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useAdminAPI } from '@/lib/api-client';
import { SECTIONS } from '@/lib/sectionConfig';
import type { SectionKey } from '@/lib/sectionConfig';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import ImageUploader from '@/components/admin/ImageUploader';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { adminDraftId } from '@/lib/admin-form-draft';
import { collectFieldChecks, requiredField, slugField } from '@/lib/admin-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Location {
  id: string;
  name: string;
}

interface ContentBlock {
  type: string;
  content?: string;
  author?: string;
  imageId?: string;
  imageUrl?: string;
  caption?: string;
  url?: string;
  platform?: 'youtube' | 'tiktok';
}

interface PostForm {
  title: string;
  slug: string;
  excerpt: string;
  summary: string;
  locationId: string;
  authorName: string;
  authorRole: string;
  publishedDate: string;
  readTimeMinutes: number;
  heroImageId: string;
  heroImageUrl?: string;
  cardImageId: string;
  cardImageUrl?: string;
  isFeatured: boolean;
  status: string;
  seoTitle: string;
  seoDescription: string;
  contentBlocks: ContentBlock[];
  accessInfo: string;
  contactEmail: string;
  methodology: string;
  findingsSummary: string;
  publicationUrl: string;
}

const emptyForm: PostForm = {
  title: '',
  slug: '',
  excerpt: '',
  summary: '',
  locationId: '',
  authorName: '',
  authorRole: '',
  publishedDate: '',
  readTimeMinutes: 5,
  heroImageId: '',
  cardImageId: '',
  isFeatured: false,
  status: 'draft',
  seoTitle: '',
  seoDescription: '',
  contentBlocks: [],
  accessInfo: '',
  contactEmail: '',
  methodology: '',
  findingsSummary: '',
  publicationUrl: '',
};

export default function SectionPostEditor({ section }: { section: SectionKey }) {
  const config = SECTIONS[section];
  const { id } = useParams();
  const navigate = useNavigate();
  const api = useAdminAPI();
  const isNew = !id || id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [locations, setLocations] = useState<Location[]>([]);
  const [form, setForm] = useState<PostForm>(emptyForm);
  const [baseline, setBaseline] = useState<PostForm | null>(null);
  const [dataReady, setDataReady] = useState(false);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: adminDraftId(`section-post-${section}`, id),
    data: form,
    setData: setForm,
    baseline,
    ready: dataReady,
  });
  const {
    fieldErrors,
    clearFieldError,
    clearAllErrors,
    validateFields,
    reportSaveError,
  } = useAdminFormErrors();

  useEffect(() => {
    setDataReady(false);
    loadData();
  }, [id, section]);

  const loadData = async () => {
    try {
      const locationsRes = await api.get<any>('/locations');
      setLocations(locationsRes.data?.items || []);

      let serverForm = { ...emptyForm };

      if (!isNew && id) {
        const postRes = await api.get<any>(`${config.apiPath}/${id}`);
        const post = postRes.data;
        serverForm = {
          title: post.title || '',
          slug: post.slug || '',
          excerpt: post.excerpt || '',
          summary: post.summary || '',
          locationId: post.locationId || '',
          authorName: post.authorName || '',
          authorRole: post.authorRole || '',
          publishedDate: post.publishedDate ? post.publishedDate.split('T')[0] : '',
          readTimeMinutes: post.readTimeMinutes || 5,
          heroImageId: post.heroImageId || '',
          heroImageUrl: post.heroImageUrl,
          cardImageId: post.cardImageId || '',
          cardImageUrl: post.cardImageUrl,
          isFeatured: post.isFeatured || false,
          status: post.status || 'draft',
          seoTitle: post.seoTitle || '',
          seoDescription: post.seoDescription || '',
          contentBlocks: post.contentBlocks || [],
          accessInfo: post.accessInfo || '',
          contactEmail: post.contactEmail || '',
          methodology: post.methodology || '',
          findingsSummary: post.findingsSummary || '',
          publicationUrl: post.publicationUrl || '',
        };
      }

      setForm(serverForm);
      setBaseline(serverForm);
      setDataReady(true);
    } catch (error: any) {
      toast.error('Failed to load data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const handleTitleChange = (title: string) => {
    setForm((f) => ({
      ...f,
      title,
      slug: isNew ? generateSlug(title) : f.slug,
    }));
  };

  const handleSave = async (publish = false) => {
    const slug = generateSlug(form.slug || form.title);
    const checks = collectFieldChecks([
      { field: 'title', error: requiredField(form.title, 'Title') },
      { field: 'slug', error: slugField(slug) },
    ]);

    if (!validateFields(checks)) {
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();

      const publishedDate = form.publishedDate
        ? new Date(form.publishedDate).toISOString()
        : new Date().toISOString();

      const payload: Record<string, unknown> = {
        title: form.title,
        slug,
        excerpt: form.excerpt,
        summary: form.summary,
        locationId: form.locationId || null,
        authorName: form.authorName,
        authorRole: form.authorRole,
        publishedDate,
        readTimeMinutes: form.readTimeMinutes,
        heroImageId: form.heroImageId || null,
        cardImageId: form.cardImageId || null,
        isFeatured: form.isFeatured,
        status: publish ? 'published' : form.status,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        contentBlocks: form.contentBlocks,
      };

      if (section === 'telehealth') {
        payload.accessInfo = form.accessInfo;
        payload.contactEmail = form.contactEmail || undefined;
      } else {
        payload.methodology = form.methodology;
        payload.findingsSummary = form.findingsSummary;
        payload.publicationUrl = form.publicationUrl || undefined;
      }

      if (isNew) {
        await api.post<any>(config.apiPath, payload);
        toast.success(`${config.label} post created`);
      } else {
        await api.put<any>(`${config.apiPath}/${id}`, payload);
        toast.success(`${config.label} post updated`);
      }

      clearDraft();
      navigate(config.adminPath);
    } catch (error: unknown) {
      reportSaveError(error, `Failed to save ${config.label} post. Please review the form and try again.`);
    } finally {
      setSaving(false);
    }
  };

  const addContentBlock = (type: string) => {
    const newBlock: ContentBlock = { type };
    if (type === 'paragraph' || type === 'heading') newBlock.content = '';
    if (type === 'quote') {
      newBlock.content = '';
      newBlock.author = '';
    }
    if (type === 'image') {
      newBlock.imageId = '';
      newBlock.caption = '';
    }
    if (type === 'video') {
      newBlock.url = '';
      newBlock.platform = 'youtube';
    }
    setForm((f) => ({ ...f, contentBlocks: [...f.contentBlocks, newBlock] }));
  };

  const updateContentBlock = (index: number, updates: Partial<ContentBlock>) => {
    setForm((f) => ({
      ...f,
      contentBlocks: f.contentBlocks.map((block, i) => (i === index ? { ...block, ...updates } : block)),
    }));
  };

  const removeContentBlock = (index: number) => {
    setForm((f) => ({
      ...f,
      contentBlocks: f.contentBlocks.filter((_, i) => i !== index),
    }));
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(config.adminPath)} className="p-2 hover:bg-gray-100 rounded-lg">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-lg font-semibold">
                {isNew ? `New ${config.label} Post` : `Edit ${config.label} Post`}
              </h1>
              <p className="text-sm text-gray-500">{form.title || 'Untitled'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => handleSave(false)} disabled={saving}>
              <Save size={16} className="mr-1" />
              Save Draft
            </Button>
            <Button size="sm" onClick={() => handleSave(true)} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
              {saving ? 'Saving...' : 'Publish'}
            </Button>
          </div>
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
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700">Basic Information</h2>
              <FormField label="Title" htmlFor="title" required error={fieldErrors.title}>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => {
                    handleTitleChange(e.target.value);
                    clearFieldError('title');
                  }}
                  className={fieldInputClass(Boolean(fieldErrors.title), 'mt-0')}
                />
              </FormField>
              <FormField
                label="URL slug"
                htmlFor="slug"
                required
                hint="Auto-generated from the title for new posts."
                error={fieldErrors.slug}
              >
                <Input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, slug: generateSlug(e.target.value) }));
                    clearFieldError('slug');
                  }}
                  className={fieldInputClass(Boolean(fieldErrors.slug), 'mt-0')}
                />
              </FormField>
              <FormField label="Short description" htmlFor="excerpt" optional>
                <Textarea
                  id="excerpt"
                  value={form.excerpt}
                  onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                  rows={3}
                  className="mt-0"
                />
              </FormField>
              <FormField label="Summary" htmlFor="summary" optional>
                <Textarea
                  id="summary"
                  value={form.summary}
                  onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                  rows={3}
                  className="mt-0"
                />
              </FormField>
            </div>

            {section === 'telehealth' && (
              <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
                <h2 className="text-sm font-semibold text-gray-700">Tele Health Details</h2>
                <div>
                  <Label htmlFor="accessInfo">How to Access</Label>
                  <Textarea
                    id="accessInfo"
                    value={form.accessInfo}
                    onChange={(e) => setForm((f) => ({ ...f, accessInfo: e.target.value }))}
                    rows={4}
                    className="mt-1"
                    placeholder="Instructions for patients or partners to access telehealth services"
                  />
                </div>
                <div>
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={form.contactEmail}
                    onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              </div>
            )}

            {section === 'research' && (
              <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
                <h2 className="text-sm font-semibold text-gray-700">Research Details</h2>
                <div>
                  <Label htmlFor="methodology">Methodology</Label>
                  <Textarea
                    id="methodology"
                    value={form.methodology}
                    onChange={(e) => setForm((f) => ({ ...f, methodology: e.target.value }))}
                    rows={4}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="findingsSummary">Key Findings</Label>
                  <Textarea
                    id="findingsSummary"
                    value={form.findingsSummary}
                    onChange={(e) => setForm((f) => ({ ...f, findingsSummary: e.target.value }))}
                    rows={4}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="publicationUrl">Publication URL</Label>
                  <Input
                    id="publicationUrl"
                    value={form.publicationUrl}
                    onChange={(e) => setForm((f) => ({ ...f, publicationUrl: e.target.value }))}
                    className="mt-1"
                    placeholder="https://"
                  />
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-700">Content Blocks</h2>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Plus size={16} className="mr-2" />
                      Add Block
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => addContentBlock('paragraph')}>Paragraph</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('heading')}>Heading</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('quote')}>Quote</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('image')}>Image</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('video')}>Video</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="space-y-4">
                {form.contentBlocks.map((block, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium uppercase text-gray-500">{block.type}</span>
                      <button onClick={() => removeContentBlock(index)} className="text-red-500 hover:text-red-700">
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {(block.type === 'paragraph' || block.type === 'heading') && (
                      <Textarea
                        value={block.content || ''}
                        onChange={(e) => updateContentBlock(index, { content: e.target.value })}
                        rows={block.type === 'heading' ? 2 : 4}
                      />
                    )}

                    {block.type === 'quote' && (
                      <div className="space-y-2">
                        <Textarea
                          value={block.content || ''}
                          onChange={(e) => updateContentBlock(index, { content: e.target.value })}
                          rows={3}
                          placeholder="Quote text"
                        />
                        <Input
                          value={block.author || ''}
                          onChange={(e) => updateContentBlock(index, { author: e.target.value })}
                          placeholder="Author"
                        />
                      </div>
                    )}

                    {block.type === 'image' && (
                      <div className="space-y-2">
                        <ImageUploader
                          value={block.imageId || ''}
                          currentImageUrl={block.imageUrl}
                          onChange={(imageId, imageUrl) =>
                            updateContentBlock(index, { imageId, imageUrl })
                          }
                          label={`Content Image ${index + 1}`}
                        />
                        <Input
                          value={block.caption || ''}
                          onChange={(e) => updateContentBlock(index, { caption: e.target.value })}
                          placeholder="Caption"
                        />
                      </div>
                    )}

                    {block.type === 'video' && (
                      <div className="space-y-2">
                        <Input
                          value={block.url || ''}
                          onChange={(e) => {
                            const url = e.target.value;
                            updateContentBlock(index, {
                              url,
                              platform: url.includes('tiktok.com') ? 'tiktok' : 'youtube',
                            });
                          }}
                          placeholder="https://www.youtube.com/watch?v=... or TikTok URL"
                        />
                        <Select
                          value={block.platform || 'youtube'}
                          onValueChange={(value: 'youtube' | 'tiktok') =>
                            updateContentBlock(index, { platform: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="youtube">YouTube</SelectItem>
                            <SelectItem value="tiktok">TikTok</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-500">
                          YouTube and TikTok links are saved to the Videos library when published.
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700">Publishing</h2>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(value) => setForm((f) => ({ ...f, status: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label>Featured</Label>
                <Switch checked={form.isFeatured} onCheckedChange={(checked) => setForm((f) => ({ ...f, isFeatured: checked }))} />
              </div>
              <div>
                <Label htmlFor="publishedDate">Publish Date</Label>
                <Input
                  id="publishedDate"
                  type="date"
                  value={form.publishedDate}
                  onChange={(e) => setForm((f) => ({ ...f, publishedDate: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="readTime">Read Time (minutes)</Label>
                <Input
                  id="readTime"
                  type="number"
                  value={form.readTimeMinutes}
                  onChange={(e) => setForm((f) => ({ ...f, readTimeMinutes: Number(e.target.value) || 5 }))}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700">Author & Location</h2>
              <Input
                value={form.authorName}
                onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
                placeholder="Author name"
              />
              <Input
                value={form.authorRole}
                onChange={(e) => setForm((f) => ({ ...f, authorRole: e.target.value }))}
                placeholder="Author role"
              />
              <Select
                value={form.locationId || 'none'}
                onValueChange={(value) => setForm((f) => ({ ...f, locationId: value === 'none' ? '' : value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No location</SelectItem>
                  {locations.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      {location.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700">Images</h2>
              <div>
                <Label>Hero Image</Label>
                <ImageUploader
                  value={form.heroImageId}
                  currentImageUrl={form.heroImageUrl}
                  onChange={(heroImageId, heroImageUrl) =>
                    setForm((f) => ({ ...f, heroImageId, heroImageUrl }))
                  }
                  label="Hero Image"
                />
              </div>
              <div>
                <ImageUploader
                  value={form.cardImageId}
                  currentImageUrl={form.cardImageUrl}
                  onChange={(cardImageId, cardImageUrl) =>
                    setForm((f) => ({ ...f, cardImageId, cardImageUrl }))
                  }
                  label="Card Image"
                />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700">SEO</h2>
              <Input
                value={form.seoTitle}
                onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
                placeholder="SEO title"
              />
              <Textarea
                value={form.seoDescription}
                onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
                rows={3}
                placeholder="SEO description"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
