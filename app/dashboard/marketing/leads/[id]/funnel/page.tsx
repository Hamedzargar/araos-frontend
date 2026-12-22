"use client";

import { useParams } from "next/navigation";
import { LeadFunnelWizard } from "@/features/leads/components/lead-funnel-wizard";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function LeadFunnelRoute() {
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
        "crm.leads.cartable.view",
        "crm.leads.cartable.manage",
        "crm.leads.cartable.manage.own",
      ]}
    >
      <LeadFunnelWizard leadId={leadId} mode="marketing" />
    </PermissionGuard>
  );
}
