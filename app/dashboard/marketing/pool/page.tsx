import { LeadPoolSection } from "@/features/leads/components/lead-pool-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function PoolLeadPage() {
  return (
    <PermissionGuard
      permission={["marketing.leads.pools.view", "marketing.leads.view"]}
    >
      <LeadPoolSection
        title="Pool Lead"
        description="لیدهای متوقف‌شده در استخر — قابل بازگردانی به Funnel فروش"
        stage="funnel_1_1"
        statsKey="pool"
        stats={[
          { key: "total", label: "کل لیدهای استخر" },
          { key: "negotiation", label: "در مذاکره", tone: "blue" },
          { key: "revivable", label: "قابل بازگردانی", tone: "green" },
        ]}
      />
    </PermissionGuard>
  );
}
