import { MarketingCartable } from "@/features/leads/components/marketing-cartable";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function MarketingCartablePage() {
  return (
    <PermissionGuard
      permission={[
        "marketing.leads.view",
        "marketing.leads.prospector",
        "marketing.leads.prospector-head",
        "marketing.leads.prospector-manager",
      ]}
    >
      <MarketingCartable />
    </PermissionGuard>
  );
}
