import { BundleSection } from "@/features/bundles/components/bundle-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function BundlesPage() {
  return (
    <PermissionGuard permission={["bundles.view", "bundles.manage"]}>
      <BundleSection />
    </PermissionGuard>
  );
}