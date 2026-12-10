"use client";

import { useParams } from "next/navigation";
import { SecondLeadEvaluationPage } from "@/features/leads/components/second-lead-evaluation-page";

export default function CrmSecondLeadEvaluationRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <SecondLeadEvaluationPage leadId={leadId} />;
}
