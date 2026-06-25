import { SidebarTrigger } from "@/components/ui/sidebar";
import { useClerk } from "@clerk/clerk-react";
import { LogOut } from "lucide-react";
import { adminSignOutRedirectUrl } from '@/lib/auth';

export function TopBar() {
  const { signOut } = useClerk();

  const handleLogout = async () => {
    await signOut({ redirectUrl: adminSignOutRedirectUrl() });
  };

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
      <SidebarTrigger className="-ml-1" />
      <div className="flex-1" />
      
      {/* Logout Button Only */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
      >
        <LogOut className="h-4 w-4" />
        <span className="hidden sm:inline">Log out</span>
      </button>
    </header>
  );
}
