import { ShowroomSettingsPage } from "@/features/showroom-settings/components/showroom-settings-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ShowroomSettingsRoute() {
  return (
    <PermissionGuard permission="marketing.showroom.view">
      <ShowroomSettingsPage />
    </PermissionGuard>
  );
}
