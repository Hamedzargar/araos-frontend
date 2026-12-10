"use client";

import { useParams } from "next/navigation";
import { LeadFunnelWizard } from "@/features/leads/components/lead-funnel-wizard";

export default function LeadFunnelRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <LeadFunnelWizard leadId={leadId} mode="marketing" />;
}
