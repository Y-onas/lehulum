import { useEffect, useState } from 'react';
import { Plus, GripVertical, Edit3, ExternalLink, Users, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useAdminAPI } from '@/lib/api-client';
import PageHeader from '@/components/admin/shared/PageHeader';
import LoadingSpinner from '@/components/admin/shared/LoadingSpinner';
import ErrorMessage from '@/components/admin/shared/ErrorMessage';
import EmptyState from '@/components/admin/shared/EmptyState';
import { Button } from '@/components/ui/button';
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

interface SocialLink {
  platform: string;
  url: string;
}

interface TeamMember {
  id: string;
  name: string;
  role?: string;
  bio?: string;
  image_url?: string;
  department?: string;
  featured?: boolean;
  published?: boolean;
  social_links?: SocialLink[] | string;
}

function getSocialLinks(member: TeamMember): SocialLink[] {
  if (Array.isArray(member.social_links)) return member.social_links;
  if (typeof member.social_links === 'string') {
    try {
      const parsed = JSON.parse(member.social_links);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
}

export default function TeamMembers() {
  const api = useAdminAPI();
  const navigate = useNavigate();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [deletingMember, setDeletingMember] = useState<TeamMember | null>(null);

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<any>('/team');
      setTeamMembers(response.data || []);
    } catch (err: any) {
      const message = err.message || 'Failed to load team members';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingMember) return;

    try {
      await api.delete<any>(`/team/${deletingMember.id}`);
      toast.success('Team member deleted successfully');
      setDeletingMember(null);
      loadTeamMembers();
    } catch (err: any) {
      toast.error('Failed to delete team member: ' + err.message);
    }
  };

  const filtered = teamMembers.filter((member) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      member.name.toLowerCase().includes(q) ||
      member.role?.toLowerCase().includes(q) ||
      member.department?.toLowerCase().includes(q)
    );
  });

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={loadTeamMembers} />;

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Team Members"
        subtitle="Manage team member profiles"
        action={
          <Button onClick={() => navigate('/admin/team/new')} size="sm" className="bg-brand-yellow hover:bg-[#E0B000]">
            <Plus size={16} className="mr-1" />
            Add member
          </Button>
        }
      />
      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search team members..."
          className="w-full max-w-sm px-3 py-2 bg-white border border-gray-200 rounded-md text-sm outline-none focus:border-brand-yellow"
        />
      </div>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
              <th className="text-left px-4 py-3 font-semibold w-8"></th>
              <th className="text-left px-4 py-3 font-semibold">Member</th>
              <th className="text-left px-4 py-3 font-semibold">Role</th>
              <th className="text-left px-4 py-3 font-semibold">Department</th>
              <th className="text-left px-4 py-3 font-semibold">Status</th>
              <th className="text-left px-4 py-3 font-semibold">Social</th>
              <th className="text-right px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8">
                  <EmptyState
                    icon={Users}
                    title={search ? 'No team members found' : 'No team members yet'}
                    description={search ? 'Try adjusting your search' : 'Add your first team member to get started'}
                  />
                </td>
              </tr>
            ) : (
              filtered.map((member) => {
                const socialLinks = getSocialLinks(member);
                return (
                  <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <GripVertical size={14} className="text-gray-300 cursor-grab" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {member.image_url ? (
                          <img src={member.image_url} alt={member.name} className="w-9 h-9 rounded-full object-cover" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-[10px] font-bold text-gray-500">{initials(member.name)}</span>
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-gray-800">{member.name}</div>
                          {member.bio && <div className="text-xs text-gray-400 line-clamp-1 max-w-xs">{member.bio}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{member.role || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{member.department || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${member.published !== false ? 'bg-brand-yellow/10 text-brand-black' : 'bg-gray-50 text-gray-500'}`}>
                          {member.published !== false ? 'Published' : 'Draft'}
                        </span>
                        {member.featured && (
                          <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-yellow-50 text-yellow-700">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {socialLinks.map((link, i) => (
                          <a
                            key={`${link.platform}-${i}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-brand-yellow transition-colors"
                            title={link.platform}
                          >
                            <ExternalLink size={12} />
                          </a>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/admin/team/${member.id}/edit`)}
                          className="p-2 text-gray-600 hover:text-brand-yellow hover:bg-brand-yellow/10 rounded transition-colors"
                          title="Edit member"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => setDeletingMember(member)}
                          className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete member"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AlertDialog open={Boolean(deletingMember)} onOpenChange={(open) => !open && setDeletingMember(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingMember?.name}"? This action cannot be undone.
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
