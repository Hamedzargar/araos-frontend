import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function DesignLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PermissionGuard
      permission={["design-projects.view", "design-projects.manage"]}
    >
      {children}
    </PermissionGuard>
  );
}
