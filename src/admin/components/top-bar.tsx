import { SidebarTrigger } from "@/components/ui/sidebar";
import { useUser, UserButton } from "@clerk/clerk-react";

export function TopBar() {
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
      <SidebarTrigger className="-ml-1" />
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium">{user?.fullName || user?.primaryEmailAddress?.emailAddress}</p>
          <p className="text-xs text-muted-foreground">Admin</p>
        </div>
        <UserButton afterSignOutUrl="/admin/login" />
      </div>
    </header>
  );
}
