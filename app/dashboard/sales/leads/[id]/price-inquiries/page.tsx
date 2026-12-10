"use client";

import { useParams } from "next/navigation";
import { LeadPriceInquiryResultsPage } from "@/features/price-inquiries/components/lead-price-inquiry-results-page";

export default function LeadPriceInquiryResultsRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <LeadPriceInquiryResultsPage leadId={leadId} />;
}
