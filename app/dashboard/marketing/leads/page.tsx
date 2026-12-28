import { LeadSection } from "@/features/leads/components/lead-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function LeadsPage() {
  return (
    <PermissionGuard
      permission={[
        "marketing.leads.view",
        "marketing.leads.pools.view",
        "marketing.leads.prospector",
        "marketing.leads.prospector-head",
        "marketing.leads.prospector-manager",
        "crm.leads.cartable.view",
        "crm.leads.cartable.manage",
        "crm.leads.cartable.manage.own",
      ]}
    >
      <LeadSection />
    </PermissionGuard>
  );
}
