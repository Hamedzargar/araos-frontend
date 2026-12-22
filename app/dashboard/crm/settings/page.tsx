import { CrmSettingsPage } from "@/features/crm-settings/components/crm-settings-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CrmSettingsRoute() {
  return (
    <PermissionGuard
      permission={["crm.settings.view", "crm.settings.manage"]}
    >
      <CrmSettingsPage />
    </PermissionGuard>
  );
}
