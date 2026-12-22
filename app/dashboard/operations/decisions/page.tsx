import { OperationDecisionsPage } from "@/features/operation-decisions/components/operation-decisions-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function OperationDecisionsRoute() {
  return (
    <PermissionGuard permission="operation-decisions.view">
      <OperationDecisionsPage />
    </PermissionGuard>
  );
}
