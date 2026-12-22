import { RoleSection } from "@/features/users/components/role-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function RolesPage() {
  return (
    <PermissionGuard
      permission={["admins.roles.view", "admins.roles.assign"]}
    >
      <RoleSection />
    </PermissionGuard>
  );
}
