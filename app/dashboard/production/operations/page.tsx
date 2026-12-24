import { ProductionOperationsPage } from "@/features/production-operations/components/production-operations-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default async function ProductionOperationsRoute({
  searchParams,
}: {
  searchParams: Promise<{ batch?: string; line?: string }>;
}) {
  const { batch, line } = await searchParams;

  return (
    <PermissionGuard
      permission={["production.operations.view", "production.operations.manage"]}
    >
      <ProductionOperationsPage
        initialBatchId={batch ? Number(batch) : undefined}
        initialLine={line ? Number(line) : undefined}
      />
    </PermissionGuard>
  );
}
