"use client";

import { useParams } from "next/navigation";
import { LeadDetail } from "@/features/leads/components/lead-detail";

export default function LeadDetailPage() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <LeadDetail leadId={leadId} />;
}
