import { InputSourceSection } from "@/features/input-sources/components/input-source-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function InputSourcesPage() {
  return (
    <PermissionGuard permission="marketing.settings.view">
      <InputSourceSection />
    </PermissionGuard>
  );
}
