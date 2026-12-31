import { LeadPoolSection } from "@/features/leads/components/lead-pool-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CrmColdPoolPage() {
  return (
    <PermissionGuard
      permission={["crm.leads.pools.view", "crm.leads.pools.manage"]}
    >
      <LeadPoolSection
        title="استخر سرد CRM"
        description="لیدهای سرد کانال CRM — قابل اتصال به کارشناس CRM یا انتقال به استخر خاموش"
        stage="cold_pool"
        statsKey="cold_pool"
        coldPoolSource="crm"
        stats={[{ key: "total", label: "کل لیدهای سرد CRM" }]}
      />
    </PermissionGuard>
  );
}
