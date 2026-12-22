import { FinalizedBatchesPage } from "@/features/production-reports/components/finalized-batches-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function FinalizedBatchesRoute() {
  return (
    <PermissionGuard
      permission={[
        "production.finalized-batches.view",
        "production.finalized-batches.manage",
      ]}
    >
      <FinalizedBatchesPage />
    </PermissionGuard>
  );
}
