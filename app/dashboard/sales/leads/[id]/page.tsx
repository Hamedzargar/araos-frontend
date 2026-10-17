"use client";

import { useParams } from "next/navigation";
import { SalesLeadDetail } from "@/features/sales/components/sales-lead-detail";

export default function SalesLeadDetailRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <SalesLeadDetail leadId={leadId} />;
}
