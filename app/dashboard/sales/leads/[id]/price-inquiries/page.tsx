"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { LeadPriceInquiryResultsPage } from "@/features/price-inquiries/components/lead-price-inquiry-results-page";

export default function LeadPriceInquiryResultsRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return (
    <PermissionGuard
      permission={[
        "sales.price-inquiries.view",
        "sales.price-inquiries.manage",
      ]}
    >
      <LeadPriceInquiryResultsPage leadId={leadId} />
    </PermissionGuard>
  );
}
