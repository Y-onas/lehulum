import { useEffect, useMemo, useState } from 'react';
import { Plus, Edit2, Trash2, Building2 } from 'lucide-react';
import { Link } from 'react-router';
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

interface TeamDepartmentRow {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sort_order?: number;
  member_count?: number;
}

const EMPTY_DEPARTMENT_FORM = { name: '', description: '', sortOrder: '0' };

export default function TeamDepartments() {
  const api = useAdminAPI();
  const [departments, setDepartments] = useState<TeamDepartmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<TeamDepartmentRow | null>(null);
  const [deletingDepartment, setDeletingDepartment] = useState<TeamDepartmentRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    sortOrder: '0',
  });
  const { fieldErrors, clearFieldError, clearAllErrors, setErrors, reportSaveError } =
    useAdminFormErrors();

  const dialogBaseline = useMemo(() => {
    if (!dialogOpen) return null;
    if (editingDepartment) {
      return {
        name: editingDepartment.name,
        description: editingDepartment.description || '',
        sortOrder: editingDepartment.sort_order?.toString() || '0',
      };
    }
    return { ...EMPTY_DEPARTMENT_FORM };
  }, [dialogOpen, editingDepartment]);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: editingDepartment ? `team-department:${editingDepartment.id}` : 'team-department:new',
    data: form,
    setData: setForm,
    baseline: dialogBaseline,
    ready: dialogOpen && dialogBaseline !== null,
  });

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      const response = await api.get<any>('/team-departments');
      setDepartments(response.data?.items || response.data || []);
    } catch (error: any) {
      toast.error('Failed to load departments: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingDepartment(null);
    setForm({ name: '', description: '', sortOrder: '0' });
    clearAllErrors();
    setDialogOpen(true);
  };

  const handleEdit = (department: TeamDepartmentRow) => {
    setEditingDepartment(department);
    setForm({
      name: department.name,
      description: department.description || '',
      sortOrder: String(department.sort_order ?? 0),
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const nameError = requiredField(form.name, 'Department name');
    if (nameError) {
      setErrors({ name: nameError });
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      sortOrder: Number.parseInt(form.sortOrder, 10) || 0,
    };

    try {
      setSaving(true);
      clearAllErrors();
      if (editingDepartment) {
        await api.put<any>(`/team-departments/${editingDepartment.id}`, payload);
        toast.success('Department updated');
      } else {
        await api.post<any>('/team-departments', payload);
        toast.success('Department created');
      }
      setDialogOpen(false);
      clearDraft();
      loadDepartments();
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save department. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingDepartment) return;

    try {
      await api.delete<any>(`/team-departments/${deletingDepartment.id}`);
      toast.success('Department deleted');
      setDeleteDialogOpen(false);
      setDeletingDepartment(null);
      loadDepartments();
    } catch (error: any) {
      toast.error('Failed to delete: ' + error.message);
    }
  };

  const filtered = departments.filter((department) =>
    !search || department.name.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading departments...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Team Departments"
        subtitle="Manage departments used to group team members on the public Team page"
        action={
          <Button onClick={handleCreate} size="sm" className="bg-brand-yellow hover:bg-[#E0B000]">
            <Plus size={16} className="mr-1" />
            Add Department
          </Button>
        }
      />

      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search departments..."
          className="w-full max-w-sm px-3 py-2 bg-white border border-gray-200 rounded-md text-sm outline-none focus:border-brand-yellow"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Department</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Slug</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Members</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Order</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                  <Building2 size={48} className="mx-auto mb-2 opacity-20" />
                  <p>No departments found</p>
                </td>
              </tr>
            ) : (
              filtered.map((department) => (
                <tr key={department.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{department.name}</div>
                    {department.description && (
                      <div className="text-xs text-gray-500 mt-0.5 max-w-md truncate">{department.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{department.slug}</td>
                  <td className="px-4 py-3">
                    <span className="bg-brand-yellow/10 text-brand-black px-2 py-0.5 rounded text-xs">
                      {department.member_count || 0} members
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{department.sort_order ?? 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(department)}
                        className="p-2 text-gray-600 hover:text-brand-yellow hover:bg-brand-yellow/10 rounded transition-colors"
                        title="Edit department"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeletingDepartment(department);
                          setDeleteDialogOpen(true);
                        }}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete department"
                        disabled={(department.member_count || 0) > 0}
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

      <p className="mt-4 text-xs text-gray-500">
        Assign departments when editing a team member.{' '}
        <Link to="/admin/team" className="text-brand-yellow hover:underline">
          Go to Team Members
        </Link>
      </p>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDepartment ? 'Edit Department' : 'Add Department'}</DialogTitle>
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
                placeholder="e.g., ENT Specialists"
                className={fieldInputClass(Boolean(fieldErrors.name), 'mt-0')}
              />
            </FormField>
            <FormField label="Description" htmlFor="description" optional>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description for this department"
                rows={3}
                className="mt-0"
              />
            </FormField>
            <FormField label="Sort order" htmlFor="sortOrder" optional>
              <Input
                id="sortOrder"
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="mt-0"
              />
            </FormField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
              {saving ? 'Saving...' : editingDepartment ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Department</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingDepartment?.name}"? This cannot be undone.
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
