"use client";

import { useParams } from "next/navigation";
import { BundleFormPage } from "@/features/bundles/components/bundle-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function EditBundlePage() {
  const params = useParams<{ id: string }>();
  const bundleId = Number(params.id);
  if (Number.isNaN(bundleId)) return null;
  return (
    <PermissionGuard permission={["bundles.view", "bundles.manage"]}>
      <BundleFormPage bundleId={bundleId} />
    </PermissionGuard>
  );
}