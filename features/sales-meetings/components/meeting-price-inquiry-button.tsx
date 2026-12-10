"use client";

import { LinkButton } from "@/components/ui/link-button";

/** Opens the meeting's price-inquiry / item-status results page. */
export function MeetingPriceInquiryButton({ leadId }: { leadId: number }) {
  return (
    <LinkButton
      variant="outline"
      size="sm"
      href={`/dashboard/sales/leads/${leadId}/price-inquiries`}
    >
      نتایج استعلام
    </LinkButton>
  );
}
