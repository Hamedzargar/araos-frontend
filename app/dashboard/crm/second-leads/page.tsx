import { SecondLeadsPage } from "@/features/leads/components/second-leads-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CrmSecondLeadsRoute() {
  return (
    <PermissionGuard permission={["crm.leads.view", "crm.leads.manage"]}>
      <SecondLeadsPage />
    </PermissionGuard>
  );
}
