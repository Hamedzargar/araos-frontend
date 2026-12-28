import { ManagerHappyCallsPage } from "@/features/happy-calls/components/manager-happy-calls-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ManagerHappyCallsRoute() {
  return (
    <PermissionGuard permission={["crm.happy-calls.manage"]}>
      <ManagerHappyCallsPage />
    </PermissionGuard>
  );
}
