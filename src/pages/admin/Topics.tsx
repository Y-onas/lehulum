import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Tag } from 'lucide-react';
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

interface Topic {
  id: string;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  article_count?: number;
  story_count?: number;
}

const EMPTY_TOPIC_FORM = { name: '', description: '', color: '#10B981' };

export default function Topics() {
  const api = useAdminAPI();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [deletingTopic, setDeletingTopic] = useState<Topic | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    color: '#10B981',
  });
  const { fieldErrors, clearFieldError, clearAllErrors, setErrors, reportSaveError } =
    useAdminFormErrors();

  const dialogBaseline = useMemo(() => {
    if (!dialogOpen) return null;
    if (editingTopic) {
      return {
        name: editingTopic.name,
        description: editingTopic.description || '',
        color: editingTopic.color || '#10B981',
      };
    }
    return { ...EMPTY_TOPIC_FORM };
  }, [dialogOpen, editingTopic]);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: editingTopic ? `topic:${editingTopic.id}` : 'topic:new',
    data: form,
    setData: setForm,
    baseline: dialogBaseline,
    ready: dialogOpen && dialogBaseline !== null,
  });

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      setLoading(true);
      const response = await api.get<any>('/topics');
      setTopics(response.data?.items || response.data || []);
    } catch (error: any) {
      toast.error('Failed to load topics: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingTopic(null);
    setForm({ name: '', description: '', color: '#10B981' });
    clearAllErrors();
    setDialogOpen(true);
  };

  const handleEdit = (topic: Topic) => {
    setEditingTopic(topic);
    setForm({
      name: topic.name,
      description: topic.description || '',
      color: topic.color || '#10B981',
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const nameError = requiredField(form.name, 'Topic name');
    if (nameError) {
      setErrors({ name: nameError });
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();
      if (editingTopic) {
        await api.put<any>(`/topics/${editingTopic.id}`, form);
        toast.success('Topic updated successfully');
      } else {
        await api.post<any>('/topics', form);
        toast.success('Topic created successfully');
      }
      setDialogOpen(false);
      clearDraft();
      loadTopics();
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save topic. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingTopic) return;

    try {
      await api.delete<any>(`/topics/${deletingTopic.id}`);
      toast.success('Topic deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingTopic(null);
      loadTopics();
    } catch (error: any) {
      toast.error('Failed to delete: ' + error.message);
    }
  };

  const openDeleteDialog = (topic: Topic) => {
    setDeletingTopic(topic);
    setDeleteDialogOpen(true);
  };

  const filteredTopics = topics.filter((t) =>
    !search || t.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalUsage = (topic: Topic) => (topic.article_count || 0) + (topic.story_count || 0);

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading topics...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Topics"
        subtitle="Manage article and story topics/categories"
        action={
          <Button onClick={handleCreate} size="sm" className="bg-brand-yellow hover:bg-[#E0B000]">
            <Plus size={16} className="mr-1" />
            Create Topic
          </Button>
        }
      />

      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search topics..."
          className="w-full max-w-sm px-3 py-2 bg-white border border-gray-200 rounded-md text-sm outline-none focus:border-brand-yellow"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Topic</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Slug</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Usage</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Description</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTopics.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                  <Tag size={48} className="mx-auto mb-2 opacity-20" />
                  <p>No topics found</p>
                  {search && <p className="text-xs mt-1">Try adjusting your search</p>}
                </td>
              </tr>
            ) : (
              filteredTopics.map((topic) => (
                <tr key={topic.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: topic.color || '#10B981' }}
                      />
                      <span className="font-medium text-gray-800">{topic.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{topic.slug}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      {topic.article_count! > 0 && (
                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs inline-block w-fit">
                          {topic.article_count} articles
                        </span>
                      )}
                      {topic.story_count! > 0 && (
                        <span className="bg-brand-yellow/10 text-brand-black px-2 py-0.5 rounded text-xs inline-block w-fit">
                          {topic.story_count} stories
                        </span>
                      )}
                      {totalUsage(topic) === 0 && (
                        <span className="text-gray-400 text-xs">Unused</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 max-w-xs truncate">
                    {topic.description || <span className="text-gray-300 italic">No description</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(topic)}
                        className="p-2 text-gray-600 hover:text-brand-yellow hover:bg-brand-yellow/10 rounded transition-colors"
                        title="Edit topic"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => openDeleteDialog(topic)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete topic"
                        disabled={totalUsage(topic) > 0}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTopic ? 'Edit Topic' : 'Create Topic'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <AdminFormDraftBanner
              draftSavedAt={draftSavedAt}
              hasDraft={hasDraft}
              onDiscard={discardDraft}
            />
            <FormErrorSummary errors={fieldErrors} />
            <FormField label="Name" htmlFor="name" required error={fieldErrors.name}>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  clearFieldError('name');
                }}
                placeholder="e.g., Hearing Loss, Outreach"
                className={fieldInputClass(Boolean(fieldErrors.name), 'mt-0')}
              />
            </FormField>
            <FormField label="Description" htmlFor="description" optional>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description of this topic"
                rows={3}
                className="mt-0"
              />
            </FormField>
            <FormField label="Color" htmlFor="color" optional>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="color"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="w-12 h-10 rounded border border-gray-200 cursor-pointer"
                />
                <Input
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  placeholder="#10B981"
                  className="flex-1 font-mono text-sm"
                />
              </div>
            </FormField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
              {saving ? 'Saving...' : editingTopic ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Topic</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingTopic?.name}"? This action cannot be undone.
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
