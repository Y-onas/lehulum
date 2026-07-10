import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, HelpCircle } from 'lucide-react';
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

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
  sort_order?: number;
  published?: boolean;
}

const EMPTY_FAQ_FORM = {
  question: '',
  answer: '',
  category: '',
  sortOrder: 0,
  published: true,
};

export default function FaqAdmin() {
  const api = useAdminAPI();
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FaqItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<FaqItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ ...EMPTY_FAQ_FORM });
  const { fieldErrors, clearFieldError, clearAllErrors, setErrors, reportSaveError } =
    useAdminFormErrors();

  const dialogBaseline = useMemo(() => {
    if (!dialogOpen) return null;
    if (editingItem) {
      return {
        question: editingItem.question,
        answer: editingItem.answer,
        category: editingItem.category || '',
        sortOrder: editingItem.sort_order ?? 0,
        published: editingItem.published !== false,
      };
    }
    return { ...EMPTY_FAQ_FORM };
  }, [dialogOpen, editingItem]);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: editingItem ? `faq:${editingItem.id}` : 'faq:new',
    data: form,
    setData: setForm,
    baseline: dialogBaseline,
    ready: dialogOpen && dialogBaseline !== null,
  });

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);
      const response = await api.get<any>('/faq/manage');
      setItems(response.data?.items || response.data || []);
    } catch (error: any) {
      toast.error('Failed to load FAQ items: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingItem(null);
    setForm({ ...EMPTY_FAQ_FORM, sortOrder: items.length });
    clearAllErrors();
    setDialogOpen(true);
  };

  const handleEdit = (item: FaqItem) => {
    setEditingItem(item);
    setForm({
      question: item.question,
      answer: item.answer,
      category: item.category || '',
      sortOrder: item.sort_order ?? 0,
      published: item.published !== false,
    });
    clearAllErrors();
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const questionError = requiredField(form.question, 'Question');
    const answerError = requiredField(form.answer, 'Answer');
    const errors: Record<string, string> = {};
    if (questionError) errors.question = questionError;
    if (answerError) errors.answer = answerError;

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();
      const payload = {
        question: form.question.trim(),
        answer: form.answer.trim(),
        category: form.category.trim() || undefined,
        sortOrder: form.sortOrder,
        published: form.published,
      };

      if (editingItem) {
        await api.put<any>(`/faq/${editingItem.id}`, payload);
        toast.success('FAQ updated successfully');
      } else {
        await api.post<any>('/faq', payload);
        toast.success('FAQ created successfully');
      }
      setDialogOpen(false);
      clearDraft();
      loadItems();
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save FAQ. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;

    try {
      await api.delete<any>(`/faq/${deletingItem.id}`);
      toast.success('FAQ deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
      loadItems();
    } catch (error: any) {
      toast.error('Failed to delete: ' + error.message);
    }
  };

  const openDeleteDialog = (item: FaqItem) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  };

  const filteredItems = items.filter((item) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading FAQ items...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="FAQ"
        subtitle="Manage frequently asked questions shown on the homepage"
        action={
          <Button onClick={handleCreate} size="sm" className="bg-brand-yellow hover:bg-[#E0B000]">
            <Plus size={16} className="mr-1" />
            Add FAQ
          </Button>
        }
      />

      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions..."
          className="w-full max-w-sm px-3 py-2 bg-white border border-gray-200 rounded-md text-sm outline-none focus:border-brand-yellow"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-3 font-semibold text-gray-700 w-12">#</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Question</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Category</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Status</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                  <HelpCircle size={48} className="mx-auto mb-2 opacity-20" />
                  <p>No FAQ items found</p>
                  {search && <p className="text-xs mt-1">Try adjusting your search</p>}
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">{item.sort_order ?? 0}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{item.question}</p>
                    <p className="text-gray-500 text-xs mt-1 line-clamp-2">{item.answer}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {item.category || <span className="text-gray-300 italic">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        item.published !== false
                          ? 'bg-green-50 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {item.published !== false ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 text-gray-600 hover:text-brand-yellow hover:bg-brand-yellow/10 rounded transition-colors"
                        title="Edit FAQ"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => openDeleteDialog(item)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete FAQ"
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit FAQ' : 'Add FAQ'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <AdminFormDraftBanner
              draftSavedAt={draftSavedAt}
              hasDraft={hasDraft}
              onDiscard={discardDraft}
            />
            <FormErrorSummary errors={fieldErrors} />
            <FormField label="Question" htmlFor="question" required error={fieldErrors.question}>
              <Input
                id="question"
                value={form.question}
                onChange={(e) => {
                  setForm({ ...form, question: e.target.value });
                  clearFieldError('question');
                }}
                placeholder="e.g., How are donations used?"
                className={fieldInputClass(Boolean(fieldErrors.question), 'mt-0')}
              />
            </FormField>
            <FormField label="Answer" htmlFor="answer" required error={fieldErrors.answer}>
              <Textarea
                id="answer"
                value={form.answer}
                onChange={(e) => {
                  setForm({ ...form, answer: e.target.value });
                  clearFieldError('answer');
                }}
                placeholder="Write a clear, helpful answer"
                rows={5}
                className={fieldInputClass(Boolean(fieldErrors.answer), 'mt-0')}
              />
            </FormField>
            <FormField label="Category" htmlFor="category" optional>
              <Input
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g., Donations, Outreach"
                className="mt-0"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Sort order" htmlFor="sortOrder" optional>
                <Input
                  id="sortOrder"
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number.parseInt(e.target.value, 10) || 0 })
                  }
                  className="mt-0"
                />
              </FormField>
              <FormField label="Status" htmlFor="published" optional>
                <label className="flex items-center gap-2 mt-2 cursor-pointer">
                  <input
                    id="published"
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Published on homepage</span>
                </label>
              </FormField>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
              {saving ? 'Saving...' : editingItem ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete FAQ</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{deletingItem?.question}&rdquo;? This action cannot be undone.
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
