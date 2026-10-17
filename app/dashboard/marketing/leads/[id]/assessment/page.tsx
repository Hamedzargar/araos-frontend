"use client";

import { useParams } from "next/navigation";
import { LeadAssessmentPage } from "@/features/leads/components/lead-assessment-page";

export default function LeadAssessmentRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <LeadAssessmentPage leadId={leadId} />;
}
