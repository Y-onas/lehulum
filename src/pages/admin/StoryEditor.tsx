import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Save, Eye, ArrowLeft, Plus, Trash2, GripVertical, ChevronUp, ChevronDown } from 'lucide-react';
import { useAdminAPI } from '@/lib/api-client';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { adminDraftId } from '@/lib/admin-form-draft';
import { collectFieldChecks, requiredField, slugField } from '@/lib/admin-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import ImageUploader from '@/components/admin/ImageUploader';
import StoryPreviewPanel from '@/components/admin/StoryPreviewPanel';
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

interface StoryType {
  id: string;
  name: string;
  slug: string;
}

interface Location {
  id: string;
  name: string;
}

interface Topic {
  id: string;
  name: string;
}

interface ContentBlock {
  _editorId?: string;
  type: string;
  content?: string;
  author?: string;
  imageId?: string;
  imageUrl?: string;
  caption?: string;
  credit?: string;
  url?: string;
  platform?: 'youtube' | 'tiktok';
  stats?: Array<{ number: string; label: string }>;
  heading?: string;
  description?: string;
  buttonText?: string;
  campaignId?: string;
}

interface StoryForm {
  title: string;
  slug: string;
  excerpt: string;
  storyTypeId: string;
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
  patientConsentConfirmed: boolean;
  seoTitle: string;
  seoDescription: string;
  topicIds: string[];
  contentBlocks: ContentBlock[];
  impactStats: Array<{ number: string; label: string }>;
}

const EMPTY_STORY_FORM: StoryForm = {
  title: '',
  slug: '',
  excerpt: '',
  storyTypeId: '',
  locationId: '',
  authorName: '',
  authorRole: '',
  publishedDate: '',
  readTimeMinutes: 5,
  heroImageId: '',
  cardImageId: '',
  isFeatured: false,
  status: 'draft',
  patientConsentConfirmed: false,
  seoTitle: '',
  seoDescription: '',
  topicIds: [],
  contentBlocks: [],
  impactStats: [],
};

function createBlockEditorId() {
  return `block-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function withEditorIds(blocks: ContentBlock[]): ContentBlock[] {
  return blocks.map((block) => ({
    ...block,
    _editorId: block._editorId || createBlockEditorId(),
  }));
}

function stripEditorId(block: ContentBlock): Omit<ContentBlock, '_editorId'> {
  const { _editorId: _, ...rest } = block;
  return rest;
}

function buildStoryPayload(form: StoryForm, slug: string, publish: boolean) {
  const publishedDate = form.publishedDate
    ? new Date(form.publishedDate).toISOString()
    : new Date().toISOString();

  const contentBlocks = form.contentBlocks
    .filter((block) => !(block.type === 'video' && !block.url?.trim()))
    .map((block) => {
      const next = stripEditorId(block);
      if (block.type !== 'image') return next;
      const imageBlock = { ...next };
      if (!imageBlock.imageId?.trim()) delete imageBlock.imageId;
      if (!imageBlock.imageUrl?.trim()) delete imageBlock.imageUrl;
      return imageBlock;
    });

  return {
    title: form.title.trim(),
    slug,
    excerpt: form.excerpt.trim() || undefined,
    storyTypeId: form.storyTypeId || undefined,
    locationId: form.locationId || undefined,
    authorName: form.authorName.trim() || undefined,
    authorRole: form.authorRole.trim() || undefined,
    publishedDate,
    readTimeMinutes: form.readTimeMinutes || undefined,
    heroImageId: form.heroImageId || undefined,
    cardImageId: form.cardImageId || undefined,
    isFeatured: form.isFeatured,
    status: publish ? 'published' : form.status,
    patientConsentConfirmed: form.patientConsentConfirmed,
    seoTitle: form.seoTitle.trim() || undefined,
    seoDescription: form.seoDescription.trim() || undefined,
    topicIds: form.topicIds.filter(Boolean),
    contentBlocks,
    impactStats: form.impactStats.filter((stat) => stat.number.trim() || stat.label.trim()),
  };
}

export default function StoryEditor() {
  const listPath = '/admin/stories';
  const { id } = useParams();
  const navigate = useNavigate();
  const api = useAdminAPI();
  const isNew = !id || id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [storyTypes, setStoryTypes] = useState<StoryType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const {
    fieldErrors,
    clearFieldError,
    clearAllErrors,
    validateFields,
    reportSaveError,
  } = useAdminFormErrors();

  const [form, setForm] = useState<StoryForm>(EMPTY_STORY_FORM);
  const [dataReady, setDataReady] = useState(false);
  const [baseline, setBaseline] = useState<StoryForm | null>(null);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: adminDraftId('story', id),
    data: form,
    setData: setForm,
    baseline,
    ready: dataReady,
  });

  useEffect(() => {
    setDataReady(false);
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      // Load story types, locations, topics
      const [typesRes, locationsRes, topicsRes] = await Promise.all([
        api.get<any>('/stories/types'),
        api.get<any>('/locations'),
        api.get<any>('/topics'),
      ]);

      setStoryTypes(typesRes.data || []);
      setLocations(locationsRes.data?.items || []);
      setTopics(topicsRes.data?.items || []);

      let serverForm = EMPTY_STORY_FORM;

      if (!isNew && id) {
        const storyRes = await api.get<any>(`/stories/${id}`);
        const story = storyRes.data;

        serverForm = {
          title: story.title || '',
          slug: story.slug || '',
          excerpt: story.excerpt || '',
          storyTypeId: story.storyTypeId || '',
          locationId: story.locationId || '',
          authorName: story.authorName || '',
          authorRole: story.authorRole || '',
          publishedDate: story.publishedDate ? story.publishedDate.split('T')[0] : '',
          readTimeMinutes: story.readTimeMinutes || 5,
          heroImageId: story.heroImageId || '',
          heroImageUrl: story.heroImageUrl,
          cardImageId: story.cardImageId || '',
          cardImageUrl: story.cardImageUrl,
          isFeatured: story.isFeatured || false,
          status: story.status || 'draft',
          patientConsentConfirmed: story.patientConsentConfirmed || false,
          seoTitle: story.seoTitle || '',
          seoDescription: story.seoDescription || '',
          topicIds: story.topics?.map((t: any) => t.id) || [],
          contentBlocks: withEditorIds(story.contentBlocks || []),
          impactStats: story.impactStats || [],
        };
      } else {
        const types = typesRes.data || [];
        serverForm = {
          ...EMPTY_STORY_FORM,
          storyTypeId: types[0]?.id || '',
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

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleTitleChange = (title: string) => {
    setForm(f => ({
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
      
      const payload = buildStoryPayload(form, slug, publish);

      if (isNew) {
        const response = await api.post<any>('/stories', payload);
        console.log('Create response:', response); // Debug log
        const storyId = response?.data?.id;
        if (!storyId) {
          console.error('No story ID in response:', response);
          toast.error('Story created but could not get ID');
          clearDraft();
          navigate(listPath);
          return;
        }
        toast.success('Story created successfully');
        clearDraft();
        navigate(listPath);
      } else {
        await api.put<any>(`/stories/${id}`, payload);
        toast.success('Story updated successfully');
        clearDraft();
        setBaseline(form);
      }
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save story. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const addContentBlock = (type: string) => {
    const newBlock: ContentBlock = { type, _editorId: createBlockEditorId() };
    
    if (type === 'paragraph' || type === 'intro_paragraph') {
      newBlock.content = '';
    } else if (type === 'quote') {
      newBlock.content = '';
      newBlock.author = '';
    } else if (type === 'image') {
      newBlock.imageId = '';
      newBlock.imageUrl = '';
      newBlock.caption = '';
      newBlock.credit = '';
    } else if (type === 'video') {
      newBlock.url = '';
      newBlock.platform = 'youtube';
      newBlock.caption = '';
    } else if (type === 'impact_numbers') {
      newBlock.stats = [{ number: '', label: '' }];
    } else if (type === 'donation_cta') {
      newBlock.heading = '';
      newBlock.description = '';
      newBlock.buttonText = 'Donate Now';
    } else if (type === 'campaign_box') {
      newBlock.campaignId = '';
    }

    setForm(f => ({
      ...f,
      contentBlocks: [...f.contentBlocks, newBlock],
    }));
  };

  const updateContentBlock = (index: number, updates: Partial<ContentBlock>) => {
    setForm(f => ({
      ...f,
      contentBlocks: f.contentBlocks.map((block, i) =>
        i === index ? { ...block, ...updates } : block
      ),
    }));
  };

  const removeContentBlock = (index: number) => {
    setForm(f => ({
      ...f,
      contentBlocks: f.contentBlocks.filter((_, i) => i !== index),
    }));
  };

  const moveContentBlock = (index: number, direction: 'up' | 'down') => {
    setForm((f) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= f.contentBlocks.length) return f;

      const next = [...f.contentBlocks];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return { ...f, contentBlocks: next };
    });
  };

  const addImpactStat = () => {
    setForm(f => ({
      ...f,
      impactStats: [...f.impactStats, { number: '', label: '' }],
    }));
  };

  const updateImpactStat = (index: number, field: 'number' | 'label', value: string) => {
    setForm(f => ({
      ...f,
      impactStats: f.impactStats.map((stat, i) =>
        i === index ? { ...stat, [field]: value } : stat
      ),
    }));
  };

  const removeImpactStat = (index: number) => {
    setForm(f => ({
      ...f,
      impactStats: f.impactStats.filter((_, i) => i !== index),
    }));
  };

  const addBlockImpactStat = (blockIndex: number) => {
    const block = form.contentBlocks[blockIndex];
    const stats = block.stats || [];
    updateContentBlock(blockIndex, { stats: [...stats, { number: '', label: '' }] });
  };

  const updateBlockImpactStat = (
    blockIndex: number,
    statIndex: number,
    field: 'number' | 'label',
    value: string
  ) => {
    const block = form.contentBlocks[blockIndex];
    const stats = (block.stats || []).map((stat, i) =>
      i === statIndex ? { ...stat, [field]: value } : stat
    );
    updateContentBlock(blockIndex, { stats });
  };

  const removeBlockImpactStat = (blockIndex: number, statIndex: number) => {
    const block = form.contentBlocks[blockIndex];
    const stats = (block.stats || []).filter((_, i) => i !== statIndex);
    updateContentBlock(blockIndex, { stats });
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
      {previewOpen && (
        <StoryPreviewPanel
          story={{
            title: form.title,
            excerpt: form.excerpt,
            authorName: form.authorName,
            authorRole: form.authorRole,
            publishedDate: form.publishedDate,
            readTimeMinutes: form.readTimeMinutes,
            heroImageUrl: form.heroImageUrl,
            category: storyTypes.find((type) => type.id === form.storyTypeId)?.name,
            contentBlocks: form.contentBlocks.map((block) => stripEditorId(block)),
            impactStats: form.impactStats,
          }}
          onClose={() => setPreviewOpen(false)}
        />
      )}
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(listPath)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-lg font-semibold">
                {isNew ? 'New Story' : 'Edit Story'}
              </h1>
              <p className="text-sm text-gray-500">{form.title || 'Untitled'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
              <Eye size={16} className="mr-1" />
              Preview
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSave(false)}
              disabled={saving}
            >
              <Save size={16} className="mr-1" />
              Save Draft
            </Button>
            <Button
              size="sm"
              onClick={() => handleSave(true)}
              disabled={saving}
              className="bg-brand-yellow hover:bg-[#E0B000]"
            >
              {saving ? 'Saving...' : 'Publish'}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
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
            {/* Basic Info */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Basic Information</h2>
              
              <div className="space-y-4">
                <FormField
                  label="Title"
                  htmlFor="title"
                  required
                  error={fieldErrors.title}
                >
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => {
                      handleTitleChange(e.target.value);
                      clearFieldError('title');
                    }}
                    placeholder="Enter story title"
                    className={fieldInputClass(Boolean(fieldErrors.title), 'mt-0')}
                  />
                </FormField>

                <FormField
                  label="URL slug"
                  htmlFor="slug"
                  required
                  hint="Used in the story URL. Auto-generated from the title for new stories."
                  error={fieldErrors.slug}
                >
                  <Input
                    id="slug"
                    value={form.slug}
                    onChange={(e) => {
                      setForm(f => ({ ...f, slug: generateSlug(e.target.value) }));
                      clearFieldError('slug');
                    }}
                    placeholder="story-url-slug"
                    className={fieldInputClass(Boolean(fieldErrors.slug), 'mt-0')}
                  />
                </FormField>

                <FormField label="Short description" htmlFor="excerpt" optional>
                  <Textarea
                    id="excerpt"
                    value={form.excerpt}
                    onChange={(e) => setForm(f => ({ ...f, excerpt: e.target.value }))}
                    placeholder="Brief summary of the story"
                    rows={3}
                    className="mt-0"
                  />
                </FormField>
              </div>
            </div>

            {/* Content Blocks */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-700">Story Content</h2>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Plus size={16} className="mr-2" />
                      Add Block
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem onClick={() => addContentBlock('intro_paragraph')}>
                      Intro Paragraph
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('paragraph')}>
                      Paragraph
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('quote')}>
                      Quote
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('image')}>
                      Image
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('video')}>
                      YouTube / TikTok
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('impact_numbers')}>
                      Impact Numbers
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('donation_cta')}>
                      Donation CTA
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addContentBlock('campaign_box')}>
                      Campaign Box
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="space-y-4">
                {form.contentBlocks.map((block, index) => (
                  <div key={block._editorId || index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <GripVertical size={16} className="text-gray-300" aria-hidden />
                        <span className="text-sm font-medium text-gray-700">
                          {block.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                        <span className="text-xs text-gray-400">#{index + 1}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveContentBlock(index, 'up')}
                          disabled={index === 0}
                          title="Move block up"
                          className="p-1.5 rounded text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveContentBlock(index, 'down')}
                          disabled={index === form.contentBlocks.length - 1}
                          title="Move block down"
                          className="p-1.5 rounded text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <ChevronDown size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeContentBlock(index)}
                          title="Remove block"
                          className="p-1.5 rounded text-red-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {(block.type === 'paragraph' || block.type === 'intro_paragraph') && (
                      <Textarea
                        value={block.content || ''}
                        onChange={(e) => updateContentBlock(index, { content: e.target.value })}
                        placeholder="Enter paragraph text"
                        rows={4}
                      />
                    )}

                    {block.type === 'quote' && (
                      <div className="space-y-3">
                        <Textarea
                          value={block.content || ''}
                          onChange={(e) => updateContentBlock(index, { content: e.target.value })}
                          placeholder="Enter quote text"
                          rows={3}
                        />
                        <Input
                          value={block.author || ''}
                          onChange={(e) => updateContentBlock(index, { author: e.target.value })}
                          placeholder="Quote author (optional)"
                        />
                      </div>
                    )}

                    {block.type === 'image' && (
                      <div className="space-y-3">
                        <ImageUploader
                          value={block.imageId || ''}
                          currentImageUrl={block.imageUrl}
                          onChange={(mediaId, imageUrl) => updateContentBlock(index, {
                            imageId: mediaId,
                            imageUrl,
                          })}
                          label={`Content Image ${index + 1}`}
                        />
                        <Input
                          value={block.caption || ''}
                          onChange={(e) => updateContentBlock(index, { caption: e.target.value })}
                          placeholder="Image caption"
                        />
                        <Input
                          value={block.credit || ''}
                          onChange={(e) => updateContentBlock(index, { credit: e.target.value })}
                          placeholder="Photo credit"
                        />
                      </div>
                    )}

                    {block.type === 'video' && (
                      <div className="space-y-3">
                        <Input
                          value={block.url || ''}
                          onChange={(e) => {
                            const url = e.target.value;
                            updateContentBlock(index, {
                              url,
                              platform: url.includes('tiktok.com') ? 'tiktok' : 'youtube',
                            });
                          }}
                          placeholder="https://www.youtube.com/watch?v=3Pusamd6BO4A or TikTok URL"
                        />
                        <Input
                          value={block.caption || ''}
                          onChange={(e) => updateContentBlock(index, { caption: e.target.value })}
                          placeholder="Video caption (optional)"
                        />
                        <p className="text-xs text-gray-500">
                          YouTube and TikTok links are saved to the Videos library when the story is published.
                        </p>
                      </div>
                    )}

                    {block.type === 'donation_cta' && (
                      <div className="space-y-3">
                        <Input
                          value={block.heading || ''}
                          onChange={(e) => updateContentBlock(index, { heading: e.target.value })}
                          placeholder="CTA heading"
                        />
                        <Textarea
                          value={block.description || ''}
                          onChange={(e) => updateContentBlock(index, { description: e.target.value })}
                          placeholder="CTA description"
                          rows={2}
                        />
                        <Input
                          value={block.buttonText || ''}
                          onChange={(e) => updateContentBlock(index, { buttonText: e.target.value })}
                          placeholder="Button text"
                        />
                      </div>
                    )}

                    {block.type === 'impact_numbers' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-500">
                            Add key numeric outcomes for this story section.
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addBlockImpactStat(index)}
                          >
                            <Plus size={14} className="mr-1" />
                            Add Stat
                          </Button>
                        </div>
                        {(block.stats || []).map((stat, statIndex) => (
                          <div key={statIndex} className="flex gap-2">
                            <Input
                              value={stat.number}
                              onChange={(e) =>
                                updateBlockImpactStat(index, statIndex, 'number', e.target.value)
                              }
                              placeholder="280"
                              className="w-24"
                            />
                            <Input
                              value={stat.label}
                              onChange={(e) =>
                                updateBlockImpactStat(index, statIndex, 'label', e.target.value)
                              }
                              placeholder="Patients screened"
                              className="flex-1"
                            />
                            <button
                              type="button"
                              onClick={() => removeBlockImpactStat(index, statIndex)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                        {(block.stats || []).length === 0 && (
                          <p className="text-sm text-gray-400">No impact stats added yet.</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {form.contentBlocks.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <p>No content blocks yet. Add your first block above.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Impact Stats */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-gray-700">Global Impact Summary (Fallback)</h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Used only when no "Impact Numbers" block exists in Story Content.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={addImpactStat}>
                  <Plus size={16} className="mr-1" />
                  Add Stat
                </Button>
              </div>

              <div className="space-y-3">
                {form.impactStats.map((stat, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={stat.number}
                      onChange={(e) => updateImpactStat(index, 'number', e.target.value)}
                      placeholder="280"
                      className="w-24"
                    />
                    <Input
                      value={stat.label}
                      onChange={(e) => updateImpactStat(index, 'label', e.target.value)}
                      placeholder="Patients screened"
                      className="flex-1"
                    />
                    <button
                      onClick={() => removeImpactStat(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Metadata */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Metadata</h2>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="storyType">Story Type</Label>
                    <button
                      type="button"
                      onClick={() => navigate('/admin/story-types')}
                      className="text-xs text-brand-black hover:text-brand-black hover:underline"
                    >
                      Manage types
                    </button>
                  </div>
                  <Select
                    value={form.storyTypeId}
                    onValueChange={(value) => setForm(f => ({ ...f, storyTypeId: value }))}
                  >
                      <SelectTrigger id="storyType" className="mt-1">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {storyTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                <div>
                  <Label htmlFor="location">Location</Label>
                  <Select
                    value={form.locationId}
                    onValueChange={(value) => setForm(f => ({ ...f, locationId: value }))}
                  >
                    <SelectTrigger id="location" className="mt-1">
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="topics">Topics</Label>
                  <div className="mt-1 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {form.topicIds.map(topicId => {
                        const topic = topics.find(t => t.id === topicId);
                        if (!topic) return null;
                        return (
                          <span
                            key={topicId}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-brand-yellow/20 text-brand-black text-xs rounded-full"
                          >
                            {topic.name}
                            <button
                              type="button"
                              onClick={() => setForm(f => ({
                                ...f,
                                topicIds: f.topicIds.filter(id => id !== topicId)
                              }))}
                              className="hover:text-brand-black"
                            >
                              ×
                            </button>
                          </span>
                        );
                      })}
                    </div>
                    <Select
                      value=""
                      onValueChange={(value) => {
                        if (!form.topicIds.includes(value)) {
                          setForm(f => ({
                            ...f,
                            topicIds: [...f.topicIds, value]
                          }));
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Add topic..." />
                      </SelectTrigger>
                      <SelectContent>
                        {topics
                          .filter(t => !form.topicIds.includes(t.id))
                          .map((topic) => (
                            <SelectItem key={topic.id} value={topic.id}>
                              {topic.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Select multiple topics (e.g., Hearing Loss, Outreach)
                  </p>
                </div>

                <div>
                  <Label htmlFor="authorName">Author Name</Label>
                  <Input
                    id="authorName"
                    value={form.authorName}
                    onChange={(e) => setForm(f => ({ ...f, authorName: e.target.value }))}
                    placeholder="Dr. John Doe"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="authorRole">Author Role</Label>
                  <Input
                    id="authorRole"
                    value={form.authorRole}
                    onChange={(e) => setForm(f => ({ ...f, authorRole: e.target.value }))}
                    placeholder="ENT Specialist"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="readTime">Read Time (minutes)</Label>
                  <Input
                    id="readTime"
                    type="number"
                    value={form.readTimeMinutes}
                    onChange={(e) => setForm(f => ({ ...f, readTimeMinutes: parseInt(e.target.value) || 5 }))}
                    className="mt-1"
                    min="1"
                    max="60"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Estimated time to read (e.g., 8 = "8 min read")
                  </p>
                </div>

                <div>
                  <Label htmlFor="publishDate">Publish Date</Label>
                  <Input
                    id="publishDate"
                    type="date"
                    value={form.publishedDate}
                    onChange={(e) => setForm(f => ({ ...f, publishedDate: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Settings */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Settings</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="featured">Featured Story</Label>
                  <Switch
                    id="featured"
                    checked={form.isFeatured}
                    onCheckedChange={(checked) => setForm(f => ({ ...f, isFeatured: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="consent">Patient Consent</Label>
                  <Switch
                    id="consent"
                    checked={form.patientConsentConfirmed}
                    onCheckedChange={(checked) => setForm(f => ({ ...f, patientConsentConfirmed: checked }))}
                  />
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(value) => setForm(f => ({ ...f, status: value }))}
                  >
                    <SelectTrigger id="status" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Images</h2>
              
              <div className="space-y-4">
                <ImageUploader
                  value={form.heroImageId}
                  currentImageUrl={form.heroImageUrl}
                  onChange={(mediaId, imageUrl) => setForm(f => ({ 
                    ...f, 
                    heroImageId: mediaId,
                    heroImageUrl: imageUrl 
                  }))}
                  label="Hero Image"
                />

                <ImageUploader
                  value={form.cardImageId}
                  currentImageUrl={form.cardImageUrl}
                  onChange={(mediaId, imageUrl) => setForm(f => ({ 
                    ...f, 
                    cardImageId: mediaId,
                    cardImageUrl: imageUrl 
                  }))}
                  label="Card Image"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
