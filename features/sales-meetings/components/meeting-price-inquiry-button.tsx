"use client";

import { LinkButton } from "@/components/ui/link-button";
import {
  canViewSalesPriceInquiries,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";

/** Opens the meeting's price-inquiry / item-status results page. */
export function MeetingPriceInquiryButton({ leadId }: { leadId: number }) {
  const { data: permissions } = usePermissions();
  if (!canViewSalesPriceInquiries(permissions)) return null;

  return (
    <LinkButton
      variant="outline"
      size="sm"
      href={`/dashboard/sales/leads/${leadId}/price-inquiries`}
    >
      نتایج استعلام کالا
    </LinkButton>
  );
}
