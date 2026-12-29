import { LeadPoolSection } from "@/features/leads/components/lead-pool-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ColdPoolPage() {
  return (
    <PermissionGuard
      permission={[
        "marketing.leads.pools.view",
        "marketing.leads.view",
        "sales.leads.super-negotiator",
      ]}
    >
      <LeadPoolSection
        title="Cold Pool"
        description="لیدهای سرد معتبر با دلیل توقف — قابل پیگیری مجدد"
        stage="cold_pool"
        statsKey="cold_pool"
        stats={[
          { key: "total", label: "کل لیدهای سرد" },
          { key: "follow_up_this_week", label: "پیگیری این هفته", tone: "amber" },
          { key: "refollowable", label: "قابل پیگیری مجدد", tone: "green" },
        ]}
      />
    </PermissionGuard>
  );
}
