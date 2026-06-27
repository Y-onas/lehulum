import { Outlet } from "react-router";
import { AppShell } from "@/components/admin/app-shell";
import AdminSessionGuard from "@/components/admin/AdminSessionGuard";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function AdminLayout() {
  return (
    <ProtectedRoute>
      <AdminSessionGuard>
        <AppShell>
          <Outlet />
        </AppShell>
      </AdminSessionGuard>
    </ProtectedRoute>
  );
}
