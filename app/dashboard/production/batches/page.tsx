import { ProductionBatchesPage } from "@/features/production-batches/components/production-batches-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ProductionBatchesRoute() {
  return (
    <PermissionGuard
      permission={["production.batches.view", "production.batches.manage"]}
    >
      <ProductionBatchesPage />
    </PermissionGuard>
  );
}
