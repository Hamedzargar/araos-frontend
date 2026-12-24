"use client";

import { useParams } from "next/navigation";
import { BatchLinePage } from "@/features/production-batches/components/batch-line-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ProductionBatchLineRoute() {
  const params = useParams<{ id: string }>();
  const batchId = Number(params.id);
  if (Number.isNaN(batchId)) return null;
  return (
    <PermissionGuard permission="production.operations.manage">
      <BatchLinePage batchId={batchId} />
    </PermissionGuard>
  );
}
