import { BundleFormPage } from "@/features/bundles/components/bundle-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CreateBundlePage() {
  return (
    <PermissionGuard permission="bundles.manage">
      <BundleFormPage />
    </PermissionGuard>
  );
}