"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SalesLeadDetail } from "@/features/sales/components/sales-lead-detail";

export default function SalesLeadDetailRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return (
    <PermissionGuard
      permission={[
        "sales.leads.negotiate",
        "sales.leads.super-negotiator",
        "sales.meetings.view",
        "sales.meetings.manage",
      ]}
    >
      <SalesLeadDetail leadId={leadId} />
    </PermissionGuard>
  );
}
