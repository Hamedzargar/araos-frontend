"use client";

import { useParams } from "next/navigation";
import { OperationBundlePage } from "@/features/operation-bundles/components/operation-bundle-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function OperationBundleDetailPage() {
  const params = useParams<{ id: string }>();
  const bundleId = Number(params.id);
  if (Number.isNaN(bundleId)) return null;
  return (
    <PermissionGuard permission="operation-bundles.view">
      <OperationBundlePage bundleId={bundleId} />
    </PermissionGuard>
  );
}
