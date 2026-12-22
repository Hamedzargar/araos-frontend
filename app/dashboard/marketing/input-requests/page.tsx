import { InputRequestSection } from "@/features/input-requests/components/input-request-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function InputRequestsPage() {
  return (
    <PermissionGuard
      permission={[
        "marketing.input-requests.view",
        "marketing.input-requests.manage",
      ]}
    >
      <InputRequestSection />
    </PermissionGuard>
  );
}
