import { LeadPoolSection } from "@/features/leads/components/lead-pool-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function DeathPoolPage() {
  return (
    <PermissionGuard
      permission={["marketing.leads.pools.view", "marketing.leads.view"]}
    >
      <LeadPoolSection
        title="Death Pool"
        description="???????? ?????? ? ?????? - ???? ?????"
        stage="death_pool"
        statsKey="death_pool"
        stats={[
          { key: "total", label: "?? ???????? ??????" },
          { key: "correctable", label: "???? ?????", tone: "amber" },
          { key: "duplicate", label: "????? ??????", tone: "red" },
        ]}
      />
    </PermissionGuard>
  );
}
