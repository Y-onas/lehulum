import { Outlet } from "react-router";
import { AppShell } from "@/components/admin/app-shell";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function AdminLayout() {
  return (
    <ProtectedRoute>
      <AppShell>
        <Outlet />
      </AppShell>
    </ProtectedRoute>
  );
}
