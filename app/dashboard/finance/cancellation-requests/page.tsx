import { FinanceCancellationRequestsPage } from "@/features/finance/components/finance-cancellation-requests-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function FinanceCancellationRequestsRoute() {
  return (
    <PermissionGuard
      permission={[
        "finance.cancellation-requests.view",
        "finance.cancellation-requests.manage",
      ]}
    >
      <FinanceCancellationRequestsPage />
    </PermissionGuard>
  );
}
