import { LeadFormPage } from "@/features/leads/components/lead-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CreateLeadPage() {
  return (
    <PermissionGuard
      permission={[
        "marketing.leads.manage",
        "marketing.leads.prospector",
        "marketing.leads.prospector-head",
        "marketing.leads.prospector-manager",
      ]}
    >
      <LeadFormPage />
    </PermissionGuard>
  );
}
