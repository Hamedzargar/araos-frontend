"use client";

import { useParams } from "next/navigation";
import { BundleDetail } from "@/features/bundles/components/bundle-detail";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function BundleDetailPage() {
  const params = useParams<{ id: string }>();
  const bundleId = Number(params.id);
  if (Number.isNaN(bundleId)) return null;
  return (
    <PermissionGuard permission={["bundles.view", "bundles.manage"]}>
      <BundleDetail bundleId={bundleId} />
    </PermissionGuard>
  );
}