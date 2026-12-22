import { DataEntryRequestsPage } from "@/features/leads/components/data-entry-requests-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function DataEntryRequestsRoute() {
  return (
    <PermissionGuard permission="data-entry-requests.view">
      <DataEntryRequestsPage />
    </PermissionGuard>
  );
}
