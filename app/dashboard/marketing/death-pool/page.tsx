import { LeadPoolSection } from "@/features/leads/components/lead-pool-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function DeathPoolPage() {
  return (
    <PermissionGuard
      permission={[
        "marketing.leads.death-pool.view",
        "marketing.leads.death-pool.manage",
      ]}
    >
      <LeadPoolSection
        title="استخر خاموش"
        description="رکوردهای خطادار و تکراری — قابل اصلاح"
        stage="death_pool"
        statsKey="death_pool"
        stats={[
          { key: "total", label: "کل رکوردهای خطادار" },
          { key: "correctable", label: "قابل اصلاح", tone: "amber" },
          { key: "duplicate", label: "رکورد تکراری", tone: "red" },
        ]}
      />
    </PermissionGuard>
  );
}
