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
        description="?????? ??? ????? ?? ???? ???? - ???? ?????? ????"
        stage="cold_pool"
        statsKey="cold_pool"
        stats={[
          { key: "total", label: "?? ?????? ???" },
          { key: "follow_up_this_week", label: "?????? ??? ????", tone: "amber" },
          { key: "refollowable", label: "???? ?????? ????", tone: "green" },
        ]}
      />
    </PermissionGuard>
  );
}
