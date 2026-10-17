"use client";

import { useParams } from "next/navigation";
import { LeadFinalizePage } from "@/features/sales/components/lead-finalize-page";

export default function LeadFinalizeRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <LeadFinalizePage leadId={leadId} />;
}
