import { CrmLeadCartable } from "@/features/leads/components/crm-lead-cartable";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CrmLeadsRoute() {
  return (
    <PermissionGuard
      permission={[
        "crm.leads.cartable.view",
        "crm.leads.cartable.manage",
        "crm.leads.cartable.manage.own",
      ]}
    >
      <CrmLeadCartable />
    </PermissionGuard>
  );
}
