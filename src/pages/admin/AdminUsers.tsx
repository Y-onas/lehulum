import { useEffect, useMemo, useState } from 'react';
import { Plus, Ban, Edit2, Trash2, CheckCircle2, Users } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { emailField, requiredField } from '@/lib/admin-form';
import { useAdminAPI } from '@/lib/api-client';
import { useConfirm } from '@/components/admin/shared/ConfirmProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

type AdminStatus = 'active' | 'invited' | 'suspended' | 'deleted';

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role_id: string;
  role_name?: string;
  status: AdminStatus;
  last_login_at?: string | null;
}

interface RoleOption {
  id: string;
  name: string;
  description?: string;
}

const roleBadgeColors: Record<string, string> = {
  super_admin: 'bg-red-50 text-red-700',
  content_manager: 'bg-blue-50 text-blue-700',
  medical_reviewer: 'bg-purple-50 text-purple-700',
  campaign_manager: 'bg-amber-50 text-amber-700',
  media_manager: 'bg-cyan-50 text-cyan-700',
  finance_viewer: 'bg-indigo-50 text-indigo-700',
  viewer: 'bg-gray-50 text-gray-600',
};

const statusBadgeColors: Record<AdminStatus, string> = {
  active: 'bg-brand-yellow/10 text-brand-black',
  invited: 'bg-blue-50 text-blue-700',
  suspended: 'bg-red-50 text-red-700',
  deleted: 'bg-gray-50 text-gray-600',
};

export default function AdminUsers() {
  const api = useAdminAPI();
  const confirm = useConfirm();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
  const [deletingUser, setDeletingUser] = useState<AdminUserRow | null>(null);

  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    roleId: 'viewer',
  });

  const [editForm, setEditForm] = useState({
    name: '',
    roleId: '',
    status: 'active' as Exclude<AdminStatus, 'deleted'>,
  });
  const { fieldErrors, clearFieldError, clearAllErrors, setErrors, reportSaveError } =
    useAdminFormErrors();

  useEffect(() => {
    void loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersResponse, rolesResponse] = await Promise.all([
        api.get<any>('/admin'),
        api.get<any>('/admin/roles'),
      ]);
      setUsers(usersResponse.data || []);
      setRoles(rolesResponse.data || []);
    } catch (error: any) {
      toast.error('Failed to load admin users: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.role_name || '').toLowerCase().includes(q)
        );
      }),
    [search, users]
  );

  const roleLabel = (user: AdminUserRow) =>
    user.role_name || roles.find((role) => role.id === user.role_id)?.name || user.role_id;

  const formatLastLogin = (value?: string | null) => {
    if (!value) return 'Never';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Never';
    return date.toLocaleString();
  };

  const openCreateDialog = () => {
    setCreateForm({
      name: '',
      email: '',
      roleId: roles[0]?.id || 'viewer',
    });
    clearAllErrors();
    setCreateDialogOpen(true);
  };

  const handleCreate = async () => {
    const errors: Record<string, string> = {};
    const nameError = requiredField(createForm.name, 'Name');
    if (nameError) errors.name = nameError;
    const emailErr = emailField(createForm.email, true);
    if (emailErr) errors.email = emailErr;
    if (!createForm.roleId) errors.roleId = 'Role is required.';

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();
      await api.post<any>('/admin', {
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        roleId: createForm.roleId,
      });
      toast.success('Admin access granted successfully');
      setCreateDialogOpen(false);
      await loadData();
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to create admin user. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const openEditDialog = (user: AdminUserRow) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      roleId: user.role_id,
      status: user.status === 'deleted' ? 'suspended' : user.status,
    });
    clearAllErrors();
    setEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingUser) return;

    const errors: Record<string, string> = {};
    const nameError = requiredField(editForm.name, 'Name');
    if (nameError) errors.name = nameError;
    if (!editForm.roleId) errors.roleId = 'Role is required.';

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();
      await api.put<any>(`/admin/${editingUser.id}`, {
        name: editForm.name.trim(),
        roleId: editForm.roleId,
        status: editForm.status,
      });
      toast.success('Admin user updated successfully');
      setEditDialogOpen(false);
      setEditingUser(null);
      await loadData();
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to update admin user. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSuspend = async (user: AdminUserRow) => {
    const isSuspended = user.status === 'suspended';
    const ok = await confirm({
      title: isSuspended ? 'Reactivate admin?' : 'Suspend admin?',
      description: isSuspended
        ? `${user.name} will be able to sign in and access the dashboard again.`
        : `${user.name} will lose dashboard access until reactivated.`,
      confirmLabel: isSuspended ? 'Reactivate' : 'Suspend',
      variant: isSuspended ? 'default' : 'destructive',
    });
    if (!ok) return;

    try {
      if (isSuspended) {
        await api.put<any>(`/admin/${user.id}`, { status: 'active' });
        toast.success('Admin reactivated');
      } else {
        await api.patch<any>(`/admin/${user.id}/suspend`, {});
        toast.success('Admin suspended');
      }
      await loadData();
    } catch (error: any) {
      toast.error('Failed to update status: ' + error.message);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;

    try {
      await api.delete<any>(`/admin/${deletingUser.id}`);
      toast.success('Admin user deleted');
      setDeleteDialogOpen(false);
      setDeletingUser(null);
      await loadData();
    } catch (error: any) {
      toast.error('Failed to delete admin user: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow" />
        <p className="mt-2 text-sm text-gray-500">Loading admin users...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Admin Users"
        subtitle="Manage admin access and permissions"
        action={
          <Button onClick={openCreateDialog} size="sm" className="bg-brand-yellow hover:bg-[#E0B000]">
            <Plus size={16} className="mr-1" />
            Grant access
          </Button>
        }
      />

      <div className="relative mb-4">
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="w-full max-w-sm"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
              <th className="text-left px-4 py-3 font-semibold">User</th>
              <th className="text-left px-4 py-3 font-semibold">Role</th>
              <th className="text-left px-4 py-3 font-semibold">Status</th>
              <th className="text-left px-4 py-3 font-semibold">Last Login</th>
              <th className="text-right px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                  <Users size={42} className="mx-auto mb-2 opacity-20" />
                  <p>No admin users found</p>
                </td>
              </tr>
            ) : (
              filtered.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-gray-500">
                          {user.name
                            .split(' ')
                            .filter(Boolean)
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 3)
                            .toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${roleBadgeColors[user.role_id] || 'bg-gray-50 text-gray-600'}`}>
                      {roleLabel(user)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${statusBadgeColors[user.status] || 'bg-gray-50 text-gray-600'}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatLastLogin(user.last_login_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEditDialog(user)}
                        className="p-1 text-gray-500 hover:text-brand-yellow transition-colors"
                        title="Edit user"
                      >
                        <Edit2 size={15} />
                      </button>
                      {user.role_id !== 'super_admin' && (
                        <button
                          onClick={() => handleToggleSuspend(user)}
                          className="p-1 text-gray-500 hover:text-amber-600 transition-colors"
                          title={user.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                        >
                          {user.status === 'suspended' ? <CheckCircle2 size={15} /> : <Ban size={15} />}
                        </button>
                      )}
                      {user.role_id !== 'super_admin' && (
                        <button
                          onClick={() => {
                            setDeletingUser(user);
                            setDeleteDialogOpen(true);
                          }}
                          className="p-1 text-gray-500 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Grant Admin Access</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <FormErrorSummary errors={fieldErrors} />
            <FormField label="Name" htmlFor="create-name" required error={fieldErrors.name}>
              <Input
                id="create-name"
                value={createForm.name}
                onChange={(e) => {
                  setCreateForm((prev) => ({ ...prev, name: e.target.value }));
                  clearFieldError('name');
                }}
                placeholder="e.g. Jane Doe"
                className={fieldInputClass(Boolean(fieldErrors.name), 'mt-0')}
              />
            </FormField>
            <FormField
              label="Email"
              htmlFor="create-email"
              required
              hint="Must match the Google account they will use to sign in. No password is set."
              error={fieldErrors.email}
            >
              <Input
                id="create-email"
                type="email"
                value={createForm.email}
                onChange={(e) => {
                  setCreateForm((prev) => ({ ...prev, email: e.target.value }));
                  clearFieldError('email');
                }}
                placeholder="jane@example.com"
                className={fieldInputClass(Boolean(fieldErrors.email), 'mt-0')}
              />
            </FormField>
            <FormField label="Role" htmlFor="create-role" required error={fieldErrors.roleId}>
              <select
                id="create-role"
                value={createForm.roleId}
                onChange={(e) => {
                  setCreateForm((prev) => ({ ...prev, roleId: e.target.value }));
                  clearFieldError('roleId');
                }}
                className={`mt-0 w-full px-3 py-2 border rounded-md text-sm bg-white ${fieldErrors.roleId ? 'border-red-400' : 'border-gray-200'}`}
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
              {saving ? 'Saving...' : 'Grant access'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editDialogOpen}
        onOpenChange={(open) => {
          setEditDialogOpen(open);
          if (!open) setEditingUser(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Admin User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <FormErrorSummary errors={fieldErrors} />
            <FormField label="Name" htmlFor="edit-name" required error={fieldErrors.name}>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => {
                  setEditForm((prev) => ({ ...prev, name: e.target.value }));
                  clearFieldError('name');
                }}
                className={fieldInputClass(Boolean(fieldErrors.name), 'mt-0')}
              />
            </FormField>
            <FormField label="Role" htmlFor="edit-role" required error={fieldErrors.roleId}>
              <select
                id="edit-role"
                value={editForm.roleId}
                onChange={(e) => {
                  setEditForm((prev) => ({ ...prev, roleId: e.target.value }));
                  clearFieldError('roleId');
                }}
                className={`mt-0 w-full px-3 py-2 border rounded-md text-sm bg-white ${fieldErrors.roleId ? 'border-red-400' : 'border-gray-200'}`}
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Status" htmlFor="edit-status" required>
              <select
                id="edit-status"
                value={editForm.status}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    status: e.target.value as Exclude<AdminStatus, 'deleted'>,
                  }))
                }
                className="mt-0 w-full px-3 py-2 border border-gray-200 rounded-md text-sm bg-white"
              >
                <option value="active">Active</option>
                <option value="invited">Invited</option>
                <option value="suspended">Suspended</option>
              </select>
            </FormField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
              {saving ? 'Saving...' : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Admin User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingUser?.name}"? This action cannot be undone.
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
