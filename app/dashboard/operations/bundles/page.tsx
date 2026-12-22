import { OperationBundleSection } from "@/features/operation-bundles/components/operation-bundle-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function OperationBundlesPage() {
  return (
    <PermissionGuard permission="operation-bundles.view">
      <OperationBundleSection />
    </PermissionGuard>
  );
}
