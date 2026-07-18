import { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useClerk, useUser } from '@clerk/clerk-react';
import { cn } from '@/lib/utils';
import { adminSignOutRedirectUrl } from '@/lib/auth';
import { ConfirmProvider } from '@/components/admin/shared/ConfirmProvider';
import { isAdminSidebarItemVisible } from '@/config/adminSidebarVisibility';
import { getStoredAdminAccess, hasAdminPermission, type AdminAccess } from '@/lib/adminAccess';
import {
  LayoutDashboard, FileText, Heart, Video, Briefcase, Megaphone,
  ClipboardList, FileCode, Image, Users, ShieldCheck, Tag,
  MapPin, FolderTree, Gift, DollarSign, CreditCard, Mail,
  Handshake, Settings, ScrollText, ChevronLeft, ChevronRight,
  Search, Bell, Menu, X, ChevronDown, LogOut, Shapes, Stethoscope, Microscope, HelpCircle
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  permissions?: string[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: 'OVERVIEW',
    items: [{ label: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={18} /> }],
  },
  {
    title: 'CONTENT',
    items: [
      { label: 'Articles', path: '/admin/articles', icon: <FileText size={18} />, permissions: ['articles:create', 'articles:update', 'articles:delete', 'articles:publish', 'articles:review'] },
      { label: 'Stories', path: '/admin/stories', icon: <Heart size={18} />, permissions: ['stories.read', 'stories.create', 'stories.update', 'stories.delete', 'stories.publish'] },
      { label: 'Tele Health', path: '/admin/telehealth', icon: <Stethoscope size={18} />, permissions: ['telehealth:read', 'telehealth:create', 'telehealth:update', 'telehealth:delete'] },
      { label: 'Research', path: '/admin/research', icon: <Microscope size={18} />, permissions: ['research:read', 'research:create', 'research:update', 'research:delete'] },
      { label: 'Videos', path: '/admin/videos', icon: <Video size={18} />, permissions: ['videos:create', 'videos:update', 'videos:delete'] },
      { label: 'Works / Missions', path: '/admin/works', icon: <Briefcase size={18} />, permissions: ['works:create', 'works:update', 'works:delete'] },
      { label: 'Campaigns', path: '/admin/campaigns', icon: <Megaphone size={18} />, permissions: ['campaigns:create', 'campaigns:update', 'campaigns:delete'] },
      { label: 'Reports', path: '/admin/reports', icon: <ClipboardList size={18} />, permissions: ['reports:create', 'reports:update', 'reports:delete'] },
      { label: 'FAQ', path: '/admin/faq', icon: <HelpCircle size={18} />, permissions: ['faq:manage'] },
      { label: 'Pages', path: '/admin/pages', icon: <FileCode size={18} />, permissions: ['pages:manage', 'settings:update'] },
    ],
  },
  {
    title: 'MEDIA',
    items: [
      { label: 'Media Library', path: '/admin/media', icon: <Image size={18} />, permissions: ['media:upload', 'media:update', 'media:delete'] },
      { label: 'Galleries', path: '/admin/galleries', icon: <LayoutDashboard size={18} />, permissions: ['media:upload', 'media:update', 'media:delete'] },
    ],
  },
  {
    title: 'PEOPLE',
    items: [
      { label: 'Team Members', path: '/admin/team', icon: <Users size={18} />, permissions: ['team:create', 'team:update', 'team:delete'] },
      { label: 'Admin Users', path: '/admin/admin-users', icon: <ShieldCheck size={18} />, permissions: ['users:view', 'users:create', 'users:update', 'users:delete'] },
    ],
  },
  {
    title: 'TAXONOMY',
    items: [
      { label: 'Story Types', path: '/admin/story-types', icon: <Shapes size={18} />, permissions: ['stories.update'] },
      { label: 'Topics', path: '/admin/topics', icon: <Tag size={18} />, permissions: ['topics:manage'] },
      { label: 'Team Departments', path: '/admin/team-departments', icon: <Users size={18} />, permissions: ['team_departments:manage'] },
      { label: 'Locations', path: '/admin/locations', icon: <MapPin size={18} />, permissions: ['locations:manage'] },
      { label: 'Categories', path: '/admin/categories', icon: <FolderTree size={18} />, permissions: ['topics:manage'] },
    ],
  },
  {
    title: 'DONATIONS',
    items: [
      { label: 'Donation Packages', path: '/admin/donation-packages', icon: <Gift size={18} />, permissions: ['packages:create', 'packages:update', 'packages:delete'] },
      { label: 'Campaign Donations', path: '/admin/donations', icon: <DollarSign size={18} />, permissions: ['donations:view', 'donations:export'] },
      { label: 'Payment Records', path: '/admin/payments', icon: <CreditCard size={18} />, permissions: ['donations:view', 'donations:export'] },
    ],
  },
  {
    title: 'REQUESTS',
    items: [
      { label: 'Contact Submissions', path: '/admin/contact-submissions', icon: <Mail size={18} />, permissions: ['contact:view'] },
      { label: 'Outreach Requests', path: '/admin/outreach-requests', icon: <Handshake size={18} />, permissions: ['outreach:view'] },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { label: 'Settings', path: '/admin/settings', icon: <Settings size={18} />, permissions: ['settings:update'] },
      { label: 'Audit Log', path: '/admin/audit-log', icon: <ScrollText size={18} />, permissions: ['audit:view'] },
    ],
  },
];

function filterNavSections(access: AdminAccess | null): NavSection[] {
  return navSections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          isAdminSidebarItemVisible(item.path) &&
          (!item.permissions?.length || hasAdminPermission(item.permissions, access))
      ),
    }))
    .filter((section) => section.items.length > 0);
}

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();
  const { signOut } = useClerk();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [adminAccess, setAdminAccess] = useState<AdminAccess | null>(() => getStoredAdminAccess());

  useEffect(() => {
    const syncAccess = () => setAdminAccess(getStoredAdminAccess());
    syncAccess();
    window.addEventListener('lehulum-admin-access-updated', syncAccess);
    return () => window.removeEventListener('lehulum-admin-access-updated', syncAccess);
  }, []);

  const visibleNavSections = useMemo(
    () => filterNavSections(adminAccess),
    [adminAccess]
  );

  const roleLabel = adminAccess?.role_name || adminAccess?.role_id?.replace(/_/g, ' ') || 'Admin';

  const displayName = user?.fullName || user?.firstName || adminAccess?.name || 'Admin';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await signOut({ redirectUrl: adminSignOutRedirectUrl() });
  };

  const isActive = (path: string) => {
    if (path === '/admin' && location.pathname === '/admin') return true;
    if (path !== '/admin' && (location.pathname === path || location.pathname.startsWith(`${path}/`))) return true;
    return false;
  };

  return (
    <ConfirmProvider>
    <div className="flex h-screen bg-[#f0efea] text-gray-800 overflow-hidden">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 bg-[#e8e7e2] border-r border-gray-200/60 flex flex-col transition-all duration-200',
          collapsed ? 'w-[60px]' : 'w-[220px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand */}
        <div className="flex items-center gap-2 px-3 py-3 border-b border-gray-200/60">
          <div className="w-7 h-7 bg-[#1a1a1a] rounded flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">S</span>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-bold text-[#1a1a1a] leading-tight">CORE / OPS</div>
              <div className="text-[9px] text-gray-500">V 3.14</div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1 hover:bg-gray-200 rounded ml-auto"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 hover:bg-gray-200 rounded"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-4">
          {visibleNavSections.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <div className="px-2 mb-1 text-[9px] font-semibold text-gray-400 uppercase tracking-wider">
                  {section.title}
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setMobileOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-[12px] transition-colors',
                      isActive(item.path)
                        ? 'bg-[#1a1a1a] text-white'
                        : 'text-gray-600 hover:bg-gray-200/60'
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* User */}
        <div className="p-2 border-t border-gray-200/60">
          <button className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md hover:bg-gray-200/60 transition-colors">
            <div className="w-6 h-6 rounded bg-gray-300 flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-gray-600">{initials || 'AD'}</span>
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 text-left">
                <div className="text-[11px] font-medium text-gray-700 truncate">{displayName}</div>
                <div className="text-[9px] text-gray-500 uppercase truncate">{roleLabel}</div>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-12 bg-[#e8e7e2] border-b border-gray-200/60 flex items-center gap-3 px-4 flex-shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-1.5 hover:bg-gray-200 rounded"
          >
            <Menu size={18} />
          </button>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 hover:bg-gray-200 rounded"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          {/* Search */}
          <div className="flex-1 max-w-md relative">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#f0efea] rounded-md text-gray-500 text-[12px] w-full hover:bg-[#eae9e4] transition-colors"
            >
              <Search size={14} />
              <span>Find articles, media, campaigns...</span>
              <kbd className="ml-auto text-[10px] bg-gray-200 px-1.5 py-0.5 rounded">⌘K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <div className="flex items-center gap-1.5 text-[11px] text-brand-yellow">
              <span className="w-1.5 h-1.5 bg-brand-yellow/100 rounded-full" />
              <span className="hidden sm:inline">LIVE</span>
            </div>
            <button className="p-1.5 hover:bg-gray-200 rounded relative">
              <Bell size={16} />
              <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 hover:bg-gray-200 rounded-md px-2 py-1 transition-colors">
                  <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center">
                    <span className="text-[10px] font-bold">{initials || 'AD'}</span>
                  </div>
                  <span className="text-[11px] text-gray-600 hidden sm:inline max-w-[140px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown size={12} className="text-gray-500 hidden sm:inline" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate">{displayName}</DropdownMenuLabel>
                <DropdownMenuLabel className="text-xs font-normal text-gray-500 truncate">
                  {user?.primaryEmailAddress?.emailAddress || 'admin@example.com'}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                  <LogOut size={14} className="mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Search modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[15vh]">
          <div className="absolute inset-0 bg-black/30" onClick={() => setSearchOpen(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-lg shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b">
              <Search size={18} className="text-gray-400" />
              <input
                autoFocus
                type="text"
                placeholder="Find articles, media, campaigns..."
                className="flex-1 text-sm outline-none"
              />
              <kbd className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded">ESC</kbd>
            </div>
            <div className="p-4 text-[12px] text-gray-500">
              Type to search across all content...
            </div>
          </div>
        </div>
      )}
    </div>
    </ConfirmProvider>
  );
}
