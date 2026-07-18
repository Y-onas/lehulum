import { Link, useLocation } from "react-router";
import { useUser } from "@clerk/clerk-react";
import {
  LayoutDashboard,
  FileText,
  Heart,
  PlayCircle,
  Globe2,
  Megaphone,
  FileBarChart2,
  FileEdit,
  HelpCircle,
  Images,
  GalleryHorizontal,
  Users,
  ShieldCheck,
  Tags,
  Building2,
  MapPin,
  FolderTree,
  Shapes,
  Package,
  CircleDollarSign,
  Receipt,
  Mail,
  Handshake,
  Settings,
  ScrollText,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { isAdminSidebarItemVisible } from "@/config/adminSidebarVisibility";

type Item = { title: string; url: string; icon: React.ComponentType<{ className?: string }> };

const groups: { label: string; items: Item[] }[] = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", url: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Content",
    items: [
      { title: "Articles", url: "/admin/articles", icon: FileText },
      { title: "Stories", url: "/admin/stories", icon: Heart },
      { title: "Videos", url: "/admin/videos", icon: PlayCircle },
      { title: "Works / Missions", url: "/admin/works", icon: Globe2 },
      { title: "Campaigns", url: "/admin/campaigns", icon: Megaphone },
      { title: "Reports", url: "/admin/reports", icon: FileBarChart2 },
      { title: "FAQ", url: "/admin/faq", icon: HelpCircle },
      { title: "Pages", url: "/admin/pages", icon: FileEdit },
    ],
  },
  {
    label: "Media",
    items: [
      { title: "Media Library", url: "/admin/media", icon: Images },
      { title: "Galleries", url: "/admin/galleries", icon: GalleryHorizontal },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Team Members", url: "/admin/team", icon: Users },
      { title: "Admin Users", url: "/admin/admin-users", icon: ShieldCheck },
    ],
  },
  {
    label: "Taxonomy",
    items: [
      { title: "Story Types", url: "/admin/story-types", icon: Shapes },
      { title: "Topics", url: "/admin/topics", icon: Tags },
      { title: "Team Departments", url: "/admin/team-departments", icon: Building2 },
      { title: "Locations", url: "/admin/locations", icon: MapPin },
      { title: "Categories", url: "/admin/categories", icon: FolderTree },
    ],
  },
  {
    label: "Donations",
    items: [
      { title: "Donation Packages", url: "/admin/donation-packages", icon: Package },
      { title: "Campaign Donations", url: "/admin/donations", icon: CircleDollarSign },
      { title: "Payment Records", url: "/admin/payments", icon: Receipt },
    ],
  },
  {
    label: "Requests",
    items: [
      { title: "Contact Submissions", url: "/admin/contact-submissions", icon: Mail },
      { title: "Outreach Requests", url: "/admin/outreach-requests", icon: Handshake },
    ],
  },
  {
    label: "System",
    items: [
      { title: "Settings", url: "/admin/settings", icon: Settings },
      { title: "Audit Log", url: "/admin/audit-log", icon: ScrollText },
    ],
  },
];

export function AppSidebar() {
  const location = useLocation();
  const { user } = useUser();

  const isActive = (url: string) =>
    url === "/admin" 
      ? location.pathname === "/admin" 
      : location.pathname.startsWith(url);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="size-7 bg-ink rounded-sm flex items-center justify-center shrink-0">
            <div className="size-2 bg-action" />
          </div>
          <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="font-display font-bold tracking-tight text-[15px]">Lehulum CMS</span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">v1.0</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {groups.map((g) => {
          const visibleItems = g.items.filter((item) => isAdminSidebarItemVisible(item.url));
          if (visibleItems.length === 0) return null;

          return (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/80">
              {g.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleItems.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                      <Link to={item.url} className="text-sm">
                        <item.icon className="size-4 shrink-0" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:justify-center">
          <div className="size-8 bg-brand-yellow rounded-full shrink-0 grid place-items-center text-brand-black text-xs font-semibold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="text-xs font-medium truncate">{user?.fullName || user?.firstName || 'Admin'}</p>
            <p className="text-[10px] text-muted-foreground truncate">{user?.primaryEmailAddress?.emailAddress}</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
