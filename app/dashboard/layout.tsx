import { Sidebar } from "@/features/sidebar";
import { Topbar } from "@/features/topbar";
import { AdminAuthGuard } from "@/features/admin-auth/components/admin-auth-guard";
import { RouteAccessGuard } from "@/features/admin-auth/components/route-access-guard";
import { DepartmentProvider } from "@/features/department/components/department-provider";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminAuthGuard>
      <DepartmentProvider>
      <div className="flex h-screen overflow-hidden bg-slate-950">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="flex-1 overflow-y-auto p-6 bg-white">
            <RouteAccessGuard>{children}</RouteAccessGuard>
          </main>
        </div>
      </div>
      </DepartmentProvider>
    </AdminAuthGuard>
  );
}
