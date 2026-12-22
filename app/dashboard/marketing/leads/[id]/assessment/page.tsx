"use client";

import { useParams } from "next/navigation";
import { LeadAssessmentPage } from "@/features/leads/components/lead-assessment-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function LeadAssessmentRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return (
    <PermissionGuard
      permission={[
        "marketing.leads.view",
        "marketing.leads.pools.view",
        "marketing.leads.prospector",
        "marketing.leads.prospector-head",
        "marketing.leads.prospector-manager",
      ]}
    >
      <LeadAssessmentPage leadId={leadId} />
    </PermissionGuard>
  );
}
