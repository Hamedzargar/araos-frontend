"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { LeadFinalizePage } from "@/features/sales/components/lead-finalize-page";

export default function LeadFinalizeRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return (
    <PermissionGuard permission="sales.leads.negotiate">
      <LeadFinalizePage leadId={leadId} />
    </PermissionGuard>
  );
}
