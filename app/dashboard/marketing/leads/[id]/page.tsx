"use client";

import { useParams } from "next/navigation";
import { LeadDetail } from "@/features/leads/components/lead-detail";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function LeadDetailPage() {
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
        "sales.leads.super-negotiator",
        "crm.leads.cartable.view",
        "crm.leads.cartable.manage",
        "crm.leads.cartable.manage.own",
      ]}
    >
      <LeadDetail leadId={leadId} />
    </PermissionGuard>
  );
}
