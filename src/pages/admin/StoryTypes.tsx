import { useEffect, useMemo, useState } from 'react';
import { Plus, Edit2, Trash2, Shapes } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { requiredField } from '@/lib/admin-form';
import { useAdminAPI } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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

interface StoryType {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
}

const EMPTY_STORY_TYPE_FORM = { name: '', slug: '', description: '', icon: '' };

export default function StoryTypes() {
  const api = useAdminAPI();
  const [items, setItems] = useState<StoryType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<StoryType | null>(null);
  const [deleting, setDeleting] = useState<StoryType | null>(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    icon: '',
  });
  const { fieldErrors, clearFieldError, clearAllErrors, setErrors, reportSaveError } =
    useAdminFormErrors();

  const dialogBaseline = useMemo(() => {
    if (!dialogOpen) return null;
    if (editing) {
      return {
        name: editing.name,
        slug: editing.slug,
        description: editing.description || '',
        icon: editing.icon || '',
      };
    }
    return { ...EMPTY_STORY_TYPE_FORM };
  }, [dialogOpen, editing]);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: editing ? `story-type:${editing.id}` : 'story-type:new',
    data: form,
    setData: setForm,
    baseline: dialogBaseline,
    ready: dialogOpen && dialogBaseline !== null,
  });

  const filtered = useMemo(
    () =>
      items.filter((type) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          type.name.toLowerCase().includes(q) ||
          type.slug.toLowerCase().includes(q) ||
          (type.description || '').toLowerCase().includes(q)
        );
      }),
    [items, search]
  );

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get<any>('/stories/types');
      setItems(res.data || []);
    } catch (error: any) {
      toast.error('Failed to load story types: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', slug: '', description: '', icon: '' });
    clearAllErrors();
    setDialogOpen(true);
  };

  const openEdit = (item: StoryType) => {
    setEditing(item);
    setForm({
      name: item.name,
      slug: item.slug,
      description: item.description || '',
      icon: item.icon || '',
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const nameError = requiredField(form.name, 'Name');
    if (nameError) {
      setErrors({ name: nameError });
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        description: form.description.trim() || undefined,
        icon: form.icon.trim() || undefined,
      };

      if (editing) {
        await api.put<any>(`/stories/types/${editing.id}`, payload);
        toast.success('Story type updated');
      } else {
        await api.post<any>('/stories/types', payload);
        toast.success('Story type created');
      }

      setDialogOpen(false);
      clearDraft();
      await load();
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save story type. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await api.delete<any>(`/stories/types/${deleting.id}`);
      toast.success('Story type deleted');
      setDeleteOpen(false);
      setDeleting(null);
      await load();
    } catch (error: any) {
      toast.error('Failed to delete: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow" />
        <p className="mt-2 text-sm text-gray-500">Loading story types...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Story Types"
        subtitle="Manage story type choices used in story editor"
        action={
          <Button onClick={openCreate} size="sm" className="bg-brand-yellow hover:bg-[#E0B000]">
            <Plus size={16} className="mr-1" />
            Add Type
          </Button>
        }
      />

      <div className="relative mb-4">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search story types..."
          className="w-full max-w-sm"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Name</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Slug</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Description</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-gray-400">
                  <Shapes size={42} className="mx-auto mb-2 opacity-20" />
                  <p>No story types found</p>
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                  <td className="px-4 py-3 text-xs font-mono text-gray-500">{item.slug}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {item.description || <span className="text-gray-300 italic">No description</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-2 text-gray-600 hover:text-brand-yellow hover:bg-brand-yellow/10 rounded transition-colors"
                        title="Edit story type"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setDeleting(item);
                          setDeleteOpen(true);
                        }}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete story type"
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Story Type' : 'Create Story Type'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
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
                  setForm((prev) => ({ ...prev, name: e.target.value }));
                  clearFieldError('name');
                }}
                placeholder="e.g. Success Story"
                className={fieldInputClass(Boolean(fieldErrors.name), 'mt-0')}
              />
            </FormField>
            <FormField label="Slug" htmlFor="slug" optional hint="Leave blank to auto-generate from the name.">
              <Input
                id="slug"
                value={form.slug}
                onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                placeholder="e.g. success-story"
                className="mt-0"
              />
            </FormField>
            <FormField label="Description" htmlFor="description" optional>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="mt-0"
              />
            </FormField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
              {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Story Type</AlertDialogTitle>
            <AlertDialogDescription>
              Delete "{deleting?.name}"? This works only when no story uses this type.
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

