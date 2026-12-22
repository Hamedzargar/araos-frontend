"use client";

import { useParams } from "next/navigation";
import { SecondLeadEvaluationPage } from "@/features/leads/components/second-lead-evaluation-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CrmSecondLeadEvaluationRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return (
    <PermissionGuard permission={["crm.leads.view", "crm.leads.manage"]}>
      <SecondLeadEvaluationPage leadId={leadId} />
    </PermissionGuard>
  );
}
